package com.expensetrack.ExpenseTrack.controller;

import com.expensetrack.ExpenseTrack.dto.request.ExpenseRequest;
import com.expensetrack.ExpenseTrack.dto.response.*;
import com.expensetrack.ExpenseTrack.service.ExpenseService;
import com.expensetrack.ExpenseTrack.service.impl.CurrentUserServiceImpl;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.YearMonth;

@RestController
@RequestMapping("${api.endpoints.base-path}${api.endpoints.expenses}")
@RequiredArgsConstructor
public class ExpenseController {

    private final ExpenseService expenseService;
    private final CurrentUserServiceImpl currentUserService;

    @PostMapping
    public ResponseEntity<ApiResponse<ExpenseResponse>> createExpense(
            @Valid @RequestBody ExpenseRequest request) {

        Long userId = currentUserService.getCurrentUserId();

        ExpenseResponse expense =
                expenseService.createExpense(userId, request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.<ExpenseResponse>builder()
                        .success(true)
                        .message("Expense created successfully")
                        .data(expense)
                        .build());
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<ExpenseResponse>>> getExpenses(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long categoryId,

            @RequestParam(required = false)
            @DateTimeFormat(pattern = "dd-MM-yyyy")
            LocalDate fromDate,

            @RequestParam(required = false)
            @DateTimeFormat(pattern = "dd-MM-yyyy")
            LocalDate toDate,

            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "expenseDate") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {

        Long userId = currentUserService.getCurrentUserId();

        LocalDate from = fromDate;
        LocalDate to = toDate;

//        System.out.println(search +" === " +from +" === "+ to);

        Page<ExpenseResponse> expenses = expenseService.getExpenses(
                userId, search, categoryId, from, to,
                page, size, sortBy, direction
        );

        return ResponseEntity.ok(
                ApiResponse.<Page<ExpenseResponse>>builder()
                        .success(true)
                        .message("Expenses retrieved successfully")
                        .data(expenses)
                        .build()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ExpenseResponse>> getExpense(
            @PathVariable Long id) {

        Long userId = currentUserService.getCurrentUserId();

        ExpenseResponse expense =
                expenseService.getExpense(userId, id);

        return ResponseEntity.ok(
                ApiResponse.<ExpenseResponse>builder()
                        .success(true)
                        .message("Expense retrieved successfully")
                        .data(expense)
                        .build()
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ExpenseResponse>> updateExpense(
            @PathVariable Long id,
            @Valid @RequestBody ExpenseRequest request) {

        Long userId = currentUserService.getCurrentUserId();

        ExpenseResponse expense =
                expenseService.updateExpense(userId, id, request);

        return ResponseEntity.ok(
                ApiResponse.<ExpenseResponse>builder()
                        .success(true)
                        .message("Expense updated successfully")
                        .data(expense)
                        .build()
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteExpense(
            @PathVariable Long id) {

        Long userId = currentUserService.getCurrentUserId();

        expenseService.deleteExpense(userId, id);

        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .message("Expense deleted successfully")
                        .build()
        );
    }

    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<ExpenseSummaryResponse>>
    getMonthlySummary(
            @RequestParam
            @DateTimeFormat(pattern = "yyyy-MM")
            YearMonth month) {

        Long userId = currentUserService.getCurrentUserId();

        ExpenseSummaryResponse summary =
                expenseService.getMonthlySummary(userId, month);

        return ResponseEntity.ok(
                ApiResponse.<ExpenseSummaryResponse>builder()
                        .success(true)
                        .message("Monthly summary retrieved successfully")
                        .data(summary)
                        .build()
        );
    }
}