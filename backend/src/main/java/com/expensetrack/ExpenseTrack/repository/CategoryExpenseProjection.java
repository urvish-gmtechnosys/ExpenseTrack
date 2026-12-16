package com.expensetrack.ExpenseTrack.repository;

import java.math.BigDecimal;

public interface CategoryExpenseProjection {

    Long getCategoryId();

    String getCategoryName();

    BigDecimal getTotalSpent();

}
