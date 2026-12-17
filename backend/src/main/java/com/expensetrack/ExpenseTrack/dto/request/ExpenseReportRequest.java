package com.expensetrack.ExpenseTrack.dto.request;

import com.expensetrack.ExpenseTrack.enums.ReportFormat;
import com.expensetrack.ExpenseTrack.enums.ReportPeriod;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

@Data
public class ExpenseReportRequest {

    @NotNull(message = "Report period is required")
    private ReportPeriod period;

    private LocalDate fromDate;

    private LocalDate toDate;

    // Example: ["2026-10", "2026-11", "2026-12"]
    private List<String> selectedMonths;

    // Supports multiple categories
    private List<Long> categoryIds;

    @DecimalMin(value = "0.0", message = "Minimum amount cannot be negative")
    private BigDecimal minAmount;

    @DecimalMin(value = "0.0", message = "Maximum amount cannot be negative")
    private BigDecimal maxAmount;

    @NotNull(message = "Export format is required")
    private ReportFormat format;
}