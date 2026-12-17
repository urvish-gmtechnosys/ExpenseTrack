package com.expensetrack.ExpenseTrack.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExpenseReportSummary {

    private Long totalRecords;

    private BigDecimal totalAmount;
}
