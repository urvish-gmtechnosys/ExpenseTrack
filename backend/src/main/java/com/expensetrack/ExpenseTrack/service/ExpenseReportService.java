package com.expensetrack.ExpenseTrack.service;

import com.expensetrack.ExpenseTrack.dto.request.ExpenseReportRequest;
import com.expensetrack.ExpenseTrack.dto.response.ExpenseReportItem;
import com.expensetrack.ExpenseTrack.dto.response.ExpenseReportResponse;
import com.expensetrack.ExpenseTrack.dto.response.ExpenseReportSummary;
import com.expensetrack.ExpenseTrack.dto.response.GeneratedReport;
import com.expensetrack.ExpenseTrack.entity.Expense;
import com.expensetrack.ExpenseTrack.enums.ReportPeriod;
import com.expensetrack.ExpenseTrack.repository.ExpenseReportRepository;
import com.expensetrack.ExpenseTrack.service.specification.ExpenseReportSpecification;

import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.dataformat.xml.XmlMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;

import lombok.RequiredArgsConstructor;
import net.sf.jasperreports.engine.*;
        import net.sf.jasperreports.engine.data.JRBeanCollectionDataSource;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVPrinter;

import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.StringWriter;

import java.math.BigDecimal;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

import java.util.*;

@Service
@RequiredArgsConstructor
public class ExpenseReportService {

    private final ExpenseReportRepository expenseReportRepository;

    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("dd-MM-yyyy");


    @Transactional(readOnly = true)
    public GeneratedReport generateReport(
            Long userId,
            ExpenseReportRequest request
    ) {

        validateRequest(request);

        // Resolve report dates
        LocalDate startDate = null;
        LocalDate endDate = null;

        switch (request.getPeriod()) {

            case TODAY -> {
                startDate = LocalDate.now(ZoneId.systemDefault());
                endDate = LocalDate.now(ZoneId.systemDefault());
            }

            case THIS_MONTH -> {
                YearMonth currentMonth = YearMonth.now(ZoneId.systemDefault());

                startDate = currentMonth.atDay(1);
                endDate = currentMonth.atEndOfMonth();
            }

            case CUSTOM_RANGE -> {
                startDate = request.getFromDate();
                endDate = request.getToDate();
            }

            case SELECTED_MONTHS -> {
                // Dates are handled separately by the specification.
            }

            case ALL_TIME -> {
                // No date filtering.
            }
        }

        // Build dynamic specification
        Specification<Expense> specification =
                ExpenseReportSpecification.build(
                        userId,
                        request,
                        startDate,
                        endDate
                );

        // Fetch ALL matching records, not paginated
        List<Expense> expenses =
                expenseReportRepository.findAll(
                        specification,
                        org.springframework.data.domain.Sort
                                .by(
                                        org.springframework.data.domain.Sort.Direction.DESC,
                                        "expenseDate"
                                )
                                .and(
                                        org.springframework.data.domain.Sort
                                                .by(
                                                        org.springframework.data.domain.Sort.Direction.DESC,
                                                        "id"
                                                )
                                )
                );

        if (expenses.isEmpty()) {
            throw new IllegalArgumentException(
                    "No expenses found for the selected report filters"
            );
        }

        // Convert entities into DTOs
        List<ExpenseReportItem> items = expenses.stream()
                .map(this::toReportItem)
                .toList();

        // Calculate total amount
        BigDecimal totalAmount = expenses.stream()
                .map(Expense::getAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        ExpenseReportSummary summary =
                new ExpenseReportSummary(
                        (long) expenses.size(),
                        totalAmount
                );

        // Prepare common report response
        ExpenseReportResponse reportResponse =
                new ExpenseReportResponse(
                        "Expense Report",
                        LocalDateTime.now(ZoneId.systemDefault()),
                        request.getPeriod().name(),
                        summary,
                        items
                );

        // Generate selected format
        return switch (request.getFormat()) {

            case PDF -> generatePdf(
                    reportResponse,
                    startDate,
                    endDate
            );

            case CSV -> generateCsv(reportResponse);

            case XML -> generateXml(reportResponse);
        };
    }

    // ------------------------------------------------
    // VALIDATION
    // ------------------------------------------------

    private void validateRequest(ExpenseReportRequest request) {

        validateRequestNotNull(request);
        validateRequiredFields(request);
        validatePeriod(request);
        validateAmountRange(request);
        validateCategoryIds(request);
    }

    private void validateRequestNotNull(ExpenseReportRequest request) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "Report request is required"
            );
        }
    }

    private void validateRequiredFields(ExpenseReportRequest request) {

        if (request.getPeriod() == null) {
            throw new IllegalArgumentException(
                    "Report period is required"
            );
        }

        if (request.getFormat() == null) {
            throw new IllegalArgumentException(
                    "Report format is required"
            );
        }
    }

    private void validatePeriod(ExpenseReportRequest request) {

        ReportPeriod period = request.getPeriod();

        if (period == ReportPeriod.CUSTOM_RANGE) {
            validateCustomDateRange(request);
            return;
        }

        if (period == ReportPeriod.SELECTED_MONTHS) {
            validateSelectedMonths(request);
        }
    }

    private void validateCustomDateRange(ExpenseReportRequest request) {

        if (request.getFromDate() == null ||
                request.getToDate() == null) {

            throw new IllegalArgumentException(
                    "Both From Date and To Date are required"
            );
        }

        if (!request.getToDate().isAfter(request.getFromDate())) {

            throw new IllegalArgumentException(
                    "To Date must be greater than From Date"
            );
        }
    }

    private void validateSelectedMonths(ExpenseReportRequest request) {

        if (request.getSelectedMonths() == null ||
                request.getSelectedMonths().isEmpty()) {

            throw new IllegalArgumentException(
                    "Please select at least one month"
            );
        }

        // Validate all selected month formats
        request.getSelectedMonths().forEach(YearMonth::parse);
    }

    private void validateAmountRange(ExpenseReportRequest request) {

        if (request.getMinAmount() == null ||
                request.getMaxAmount() == null) {
            return;
        }

        if (request.getMinAmount().compareTo(request.getMaxAmount()) > 0) {

            throw new IllegalArgumentException(
                    "Minimum amount cannot exceed maximum amount"
            );
        }
    }

    private void validateCategoryIds(ExpenseReportRequest request) {

        if (request.getCategoryIds() == null) {
            return;
        }

        boolean hasInvalidCategory = request.getCategoryIds()
                .stream()
                .anyMatch(id -> id == null || id <= 0);

        if (hasInvalidCategory) {
            throw new IllegalArgumentException(
                    "Invalid category selection"
            );
        }
    }

    // ------------------------------------------------
    // ENTITY TO DTO MAPPER
    // ------------------------------------------------

    private ExpenseReportItem toReportItem(Expense expense) {

        String categoryName = expense.getCategory() != null
                ? expense.getCategory().getName()
                : "Uncategorized";

        return new ExpenseReportItem(
                expense.getId(),
                expense.getTitle(),
                categoryName,
                expense.getAmount(),
                expense.getExpenseDate(),
                expense.getNotes()
        );
    }

    // ------------------------------------------------
    // PDF GENERATION - JASPER REPORTS
    // ------------------------------------------------

    private GeneratedReport generatePdf(
            ExpenseReportResponse report,
            LocalDate startDate,
            LocalDate endDate
    ) {

        try (
                InputStream inputStream =
                        getClass().getResourceAsStream(
                                "/reports/jasper/expense-report.jrxml"
                        );

                ByteArrayOutputStream outputStream =
                        new ByteArrayOutputStream()
        ) {

            if (inputStream == null) {
                throw new IllegalStateException(
                        "Expense report JRXML template not found"
                );
            }

            JasperReport jasperReport =
                    JasperCompileManager.compileReport(inputStream);

            Map<String, Object> parameters = new HashMap<>();

            parameters.put(
                    "REPORT_TITLE",
                    report.getReportTitle()
            );

            parameters.put(
                    "GENERATED_AT",
                    report.getGeneratedAt()
                            .format(DateTimeFormatter.ofPattern(
                                    "dd-MM-yyyy HH:mm"
                            ))
            );

            parameters.put(
                    "REPORT_PERIOD",
                    getPeriodLabel(report.getPeriod(), startDate, endDate)
            );

            parameters.put(
                    "TOTAL_RECORDS",
                    report.getSummary().getTotalRecords()
            );

            parameters.put(
                    "TOTAL_AMOUNT",
                    report.getSummary().getTotalAmount()
            );

            JRBeanCollectionDataSource dataSource =
                    new JRBeanCollectionDataSource(
                            report.getExpenses()
                    );

            JasperPrint jasperPrint =
                    JasperFillManager.fillReport(
                            jasperReport,
                            parameters,
                            dataSource
                    );

            JasperExportManager.exportReportToPdfStream(
                    jasperPrint,
                    outputStream
            );

            return new GeneratedReport(
                    outputStream.toByteArray(),
                    "application/pdf",
                    createFilename("pdf")
            );

        } catch (Exception exception) {

            throw new RuntimeException(
                    "Unable to generate PDF expense report",
                    exception
            );
        }
    }

    // ------------------------------------------------
    // CSV GENERATION
    // ------------------------------------------------

    private GeneratedReport generateCsv(
            ExpenseReportResponse report
    ) {

        try (StringWriter writer = new StringWriter()) {

            CSVFormat format = CSVFormat.DEFAULT.builder()
                    .setHeader(
                            "Expense ID",
                            "Title",
                            "Category",
                            "Amount",
                            "Expense Date",
                            "Notes"
                    )
                    .get();

            try (CSVPrinter csvPrinter =
                         new CSVPrinter(writer, format)) {

                for (ExpenseReportItem item : report.getExpenses()) {

                    csvPrinter.printRecord(
                            item.getId(),
                            safeCsvValue(item.getTitle()),
                            safeCsvValue(item.getCategoryName()),
                            item.getAmount(),
                            item.getExpenseDate() != null
                                    ? item.getExpenseDate().format(DATE_FORMAT)
                                    : "",
                            safeCsvValue(item.getNotes())
                    );
                }
            }

            return new GeneratedReport(
                    writer.toString().getBytes(
                            java.nio.charset.StandardCharsets.UTF_8
                    ),
                    "text/csv;charset=UTF-8",
                    createFilename("csv")
            );

        } catch (Exception exception) {

            throw new RuntimeException(
                    "Unable to generate CSV expense report",
                    exception
            );
        }
    }

    // ------------------------------------------------
    // XML GENERATION
    // ------------------------------------------------

    private GeneratedReport generateXml(
            ExpenseReportResponse report
    ) {

        try {

            XmlMapper xmlMapper = new XmlMapper();

            xmlMapper.registerModule(new JavaTimeModule());

            xmlMapper.disable(
                    SerializationFeature.WRITE_DATES_AS_TIMESTAMPS
            );

            byte[] xmlBytes = xmlMapper
                    .writerWithDefaultPrettyPrinter()
                    .writeValueAsBytes(report);

            return new GeneratedReport(
                    xmlBytes,
                    "application/xml;charset=UTF-8",
                    createFilename("xml")
            );

        } catch (Exception exception) {

            throw new RuntimeException(
                    "Unable to generate XML expense report",
                    exception
            );
        }
    }

    // ------------------------------------------------
    // HELPER METHODS
    // ------------------------------------------------

    private String getPeriodLabel(
            String period,
            LocalDate startDate,
            LocalDate endDate
    ) {

        if (startDate != null && endDate != null) {

            return startDate.format(DATE_FORMAT)
                    + " to "
                    + endDate.format(DATE_FORMAT);
        }

        return period.replace("_", " ");
    }

    private String createFilename(String extension) {

        return "Expense_Report_"
                + LocalDateTime.now(ZoneId.systemDefault()).format(
                DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss")
        )
                + "."
                + extension;
    }

    // Protect spreadsheet users from formula injection.
    private String safeCsvValue(String value) {

        if (value == null) {
            return "";
        }

        String normalized = value.stripLeading();

        if (!normalized.isEmpty()
                && "=+-@".indexOf(normalized.charAt(0)) >= 0) {

            return "'" + value;
        }

        return value;
    }
}
