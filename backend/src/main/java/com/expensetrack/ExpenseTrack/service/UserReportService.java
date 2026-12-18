package com.expensetrack.ExpenseTrack.service;

import com.expensetrack.ExpenseTrack.dto.response.UserReport;
import com.expensetrack.ExpenseTrack.dto.response.UserReportDTO;
import com.expensetrack.ExpenseTrack.dto.response.UserResponse;
import com.expensetrack.ExpenseTrack.entity.User;
import com.expensetrack.ExpenseTrack.enums.ReportFormat;
import com.expensetrack.ExpenseTrack.enums.Role;
import com.expensetrack.ExpenseTrack.repository.UserRepository;
import com.expensetrack.ExpenseTrack.service.specification.UserSpecification;
import com.fasterxml.jackson.dataformat.xml.XmlMapper;
import net.sf.jasperreports.engine.*;
import net.sf.jasperreports.engine.data.JRBeanCollectionDataSource;
import net.sf.jasperreports.engine.export.JRCsvExporter;
import net.sf.jasperreports.export.SimpleExporterInput;
import net.sf.jasperreports.export.SimpleWriterExporterOutput;

import java.io.*;
import java.time.*;
import java.util.*;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserReportService {

    private final UserRepository userRepository;

    public byte[] generateUserReport(
            String roleFilter,
            LocalDate fromDate,
            LocalDate toDate,
            ReportFormat format
    ) throws Exception {

        // Validate date range
        if (fromDate != null && toDate != null
                && fromDate.isAfter(toDate)) {
            throw new IllegalArgumentException(
                    "From date cannot be after to date"
            );
        }

        // Convert ALL to null so no role filter is applied
        Role role = null;

        if (roleFilter != null
                && !roleFilter.equalsIgnoreCase("ALL")) {
            role = Role.valueOf(
                    roleFilter.trim().toUpperCase()
            );
        }


//        System.out.println(role + " == " + fromDate + " == " + toDate );

        // Fetch filtered users
        Specification<User> specification =
                UserSpecification.filterUsers(
                        role,
                        fromDate,
                        toDate
                );

        List<User> users = userRepository.findAll(
                specification,
                Sort.by(Sort.Direction.DESC, "createdAt")
        );

        // Convert entity to report DTO
        List<UserReportDTO> reportData = users.stream()
                .map(user -> new UserReportDTO(
                        user.getId(),
                        user.getFullName(),
                        user.getEmail(),
                        user.getRole().name(),
                        user.getCreatedAt().toString()
                ))
                .toList();


        if (format == ReportFormat.XML) {
            return exportUsersAsXml(reportData);
        }

        // Load JRXML
        InputStream reportStream =
                getClass().getResourceAsStream(
                        "/reports/jasper/users-report.jrxml"
                );

        if (reportStream == null) {
            throw new FileNotFoundException(
                    "User report template not found"
            );
        }

        JasperReport jasperReport;

        try (reportStream) {
            jasperReport = JasperCompileManager.compileReport(
                    reportStream
            );
        }

        // Prepare report parameters
        Map<String, Object> parameters = new HashMap<>();

        parameters.put("REPORT_TITLE", "User Report");

        parameters.put(
                "GENERATED_AT",
                LocalDateTime.now().toString()
        );

        parameters.put(
                "REPORT_PERIOD",
                fromDate == null && toDate == null
                        ? "All Users"
                        : (fromDate == null ? "Beginning" : fromDate)
                        + " to "
                        + (toDate == null ? "Present" : toDate)
        );

        parameters.put(
                "TOTAL_RECORDS",
                (long) reportData.size()
        );

        // Fill report
        JRBeanCollectionDataSource dataSource =
                new JRBeanCollectionDataSource(reportData);

        JasperPrint jasperPrint =
                JasperFillManager.fillReport(
                        jasperReport,
                        parameters,
                        dataSource
                );

        // Export based on selected format
        return exportReport(jasperPrint, format);
    }

    private byte[] exportReport(
            JasperPrint jasperPrint,
            ReportFormat format
    ) throws JRException {

        ByteArrayOutputStream output =
                new ByteArrayOutputStream();

        switch (format) {

            case PDF -> {
                JasperExportManager.exportReportToPdfStream(
                        jasperPrint,
                        output
                );
            }

            case CSV -> {
                JRCsvExporter exporter = new JRCsvExporter();

                exporter.setExporterInput(
                        new SimpleExporterInput(jasperPrint)
                );

                exporter.setExporterOutput(
                        new SimpleWriterExporterOutput(output)
                );

                exporter.exportReport();
            }

            case XML -> {
                JasperExportManager.exportReportToXmlStream(
                        jasperPrint,
                        output
                );
            }
        }

        return output.toByteArray();
    }


    private byte[] exportUsersAsXml(
            List<UserReportDTO> users
    ) throws Exception {

        XmlMapper xmlMapper = new XmlMapper();

        return xmlMapper.writerWithDefaultPrettyPrinter()
                .writeValueAsBytes(new UserReport(users));
    }
}