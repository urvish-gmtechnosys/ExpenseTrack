package com.expensetrack.ExpenseTrack.service;

import com.expensetrack.ExpenseTrack.dto.request.ExpenseRequest;
import com.expensetrack.ExpenseTrack.dto.response.ExpenseResponse;
import com.expensetrack.ExpenseTrack.dto.response.ExpenseSummaryResponse;

import org.springframework.data.domain.Page;

import java.time.LocalDate;
import java.time.YearMonth;

public interface ExpenseService {

    ExpenseResponse createExpense(Long userId, ExpenseRequest request);

    Page<ExpenseResponse> getExpenses(
            Long userId,
            String search,
            Long categoryId,
            LocalDate from,
            LocalDate to,
            int page,
            int size,
            String sortBy,
            String direction
    );

    ExpenseResponse getExpense(Long userId, Long expenseId);

    ExpenseResponse updateExpense(
            Long userId,
            Long expenseId,
            ExpenseRequest request
    );

    void deleteExpense(Long userId, Long expenseId);

    ExpenseSummaryResponse getMonthlySummary(Long userId, YearMonth month);
}