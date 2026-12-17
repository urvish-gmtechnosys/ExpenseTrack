package com.expensetrack.ExpenseTrack.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExpenseReportItem {

    private Long id;

    private String title;

    private String categoryName;

    private BigDecimal amount;

    private LocalDate expenseDate;

    private String notes;
}
