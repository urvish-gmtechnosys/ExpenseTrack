package com.expensetrack.ExpenseTrack.dto.response;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CategorySummaryResponse {

    private Long categoryId;
    private String categoryName;
    private BigDecimal totalSpent;
}
