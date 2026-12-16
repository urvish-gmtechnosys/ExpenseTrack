package com.expensetrack.ExpenseTrack.mapper;

import com.expensetrack.ExpenseTrack.dto.request.ExpenseRequest;
import com.expensetrack.ExpenseTrack.dto.response.ExpenseResponse;
import com.expensetrack.ExpenseTrack.entity.*;

import java.time.LocalDateTime;

public class ExpenseMapper {

    private ExpenseMapper() {}

    public static Expense toEntity( ExpenseRequest request, User user, Category category) {

        return Expense.builder()
                .title(request.getTitle().trim())
                .amount(request.getAmount())
                .expenseDate(request.getExpenseDate())
                .notes(request.getNotes())
                .user(user)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .category(category)
                .build();
    }

    public static void updateEntity(
            Expense expense,
            ExpenseRequest request,
            Category category) {

        expense.setTitle(request.getTitle().trim());
        expense.setAmount(request.getAmount());
        expense.setExpenseDate(request.getExpenseDate());
        expense.setNotes(request.getNotes());
        expense.setUpdatedAt(LocalDateTime.now());
        expense.setCategory(category);
    }

    public static ExpenseResponse toResponse(Expense expense) {

        return ExpenseResponse.builder()
                .id(expense.getId())
                .title(expense.getTitle())
                .amount(expense.getAmount())
                .expenseDate(expense.getExpenseDate())
                .notes(expense.getNotes())
                .categoryId(expense.getCategory().getId())
                .categoryName(expense.getCategory().getName())
                .createdAt(expense.getCreatedAt())
                .updatedAt(expense.getUpdatedAt())
                .build();
    }
}
