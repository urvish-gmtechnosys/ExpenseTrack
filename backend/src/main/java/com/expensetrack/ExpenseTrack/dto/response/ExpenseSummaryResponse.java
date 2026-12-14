package com.expensetrack.ExpenseTrack.dto.response;

import lombok.*;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExpenseSummaryResponse {

    private YearMonth month;
    private BigDecimal totalSpent;
    private List<CategorySummaryResponse> categoryBreakdown;
}
