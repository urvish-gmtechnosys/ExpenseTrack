package com.expensetrack.ExpenseTrack.service.impl;

import com.expensetrack.ExpenseTrack.dto.request.ExpenseRequest;
import com.expensetrack.ExpenseTrack.dto.response.*;

import com.expensetrack.ExpenseTrack.entity.*;

import com.expensetrack.ExpenseTrack.exception.*;

import com.expensetrack.ExpenseTrack.mapper.ExpenseMapper;

import com.expensetrack.ExpenseTrack.repository.*;

import com.expensetrack.ExpenseTrack.service.ExpenseService;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.*;
        import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Set;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class ExpenseServiceImpl implements ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final CurrentUserServiceImpl currentUserService;

    private User getUser(Long userId) {

        return userRepository.findByIdAndIsDeletedFalse(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with ID: " + userId
                        )
                );
    }

    private Expense getExpenseEntity(Long expenseId, Long userId) {

        return expenseRepository
                .findByIdAndUserIdAndIsDeletedFalse(expenseId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Expense not found with ID: " + expenseId
                        )
                );
    }

    private Category getCategory(Long categoryId) {
        return categoryRepository
                .findByIdAndIsDeletedFalse(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Category not found"));
    }

    private void checkDuplicate(
            ExpenseRequest request,
            Long userId,
            Long currentExpenseId) {

        String title = request.getTitle().trim();

        boolean exists;

        if (currentExpenseId == null) {

            exists = expenseRepository
                    .existsByTitleIgnoreCaseAndAmountAndExpenseDateAndCategoryIdAndUserIdAndIsDeletedFalse(
                            title,
                            request.getAmount(),
                            request.getExpenseDate(),
                            request.getCategoryId(),
                            userId
                    );

        } else {

            exists = expenseRepository
                    .existsByTitleIgnoreCaseAndAmountAndExpenseDateAndCategoryIdAndUserIdAndIdNotAndIsDeletedFalse(
                            title,
                            request.getAmount(),
                            request.getExpenseDate(),
                            request.getCategoryId(),
                            userId,
                            currentExpenseId
                    );
        }

        if (exists) {
            throw new DuplicateResourceException(
                    "An identical expense already exists"
            );
        }
    }

    @Override
    public ExpenseResponse createExpense(
            Long userId,
            ExpenseRequest request) {

        User user = getUser(userId);

        Category category = getCategory( request.getCategoryId() );

        checkDuplicate(request, userId, null);

        Expense expense = ExpenseMapper.toEntity(  request, user, category );

        Expense saved = expenseRepository.save(expense);

        ExpenseResponse savedExpense = ExpenseMapper.toResponse(saved);

        log.info(
                "Expense created | Expense ID: {} | User ID: {}",
                savedExpense.getId(),
                userId
        );

        return savedExpense;

    }

    // Helper Methods

    private void validatePagination(int page, int size) {

        if (page < 0) {
            throw new GetExpensesValidationException(
                    "Page number cannot be negative"
            );
        }

        if (size < 1 || size > 100) {
            throw new GetExpensesValidationException(
                    "Page size must be between 1 and 100"
            );
        }
    }


    private void validateDateRange(
            LocalDate fromDate,
            LocalDate toDate) {

        if (fromDate == null || toDate == null) {
            return;
        }

        if (fromDate.isAfter(toDate)) {
            throw new GetExpensesValidationException(
                    "From date cannot be after to date"
            );
        }
    }


    private void validateCategory(Long categoryId) {

        if (categoryId == null) {
            return;
        }

        getCategory(categoryId);
    }


    private Sort getExpenseSort(String sortBy, String direction) {

        List<String> allowedSortFields = List.of(
                "id",
                "title",
                "amount",
                "expenseDate",
                "createdAt"
        );

        if (sortBy == null || !allowedSortFields.contains(sortBy)) {
            throw new GetExpensesValidationException(
                    "Invalid sort field"
            );
        }

        if (direction == null) {
            throw new GetExpensesValidationException(
                    "Direction must be asc or desc"
            );
        }

        if ("asc".equalsIgnoreCase(direction)) {
            return Sort.by(sortBy).ascending();
        }

        if ("desc".equalsIgnoreCase(direction)) {
            return Sort.by(sortBy).descending();
        }

        throw new GetExpensesValidationException(
                "Direction must be asc or desc"
        );
    }


    private String normalizeSearch(String search) {

        if (search == null || search.isBlank()) {
            return "";
        }

        return search.trim();
    }


    private Long getSafeCategoryId(Long categoryId) {

        if (categoryId == null) {
            return -1L;
        }

        return categoryId;
    }

    private LocalDate getSafeDate(LocalDate date) {

        if (date == null) {
            return LocalDate.of(2000, 1, 1);
        }

        return date;
    }

    @Transactional(readOnly = true)
    public Page<ExpenseResponse> getExpenses(
            Long userId,
            String search,
            Long categoryId,
            LocalDate fromDate,
            LocalDate toDate,
            int page,
            int size,
            String sortBy,
            String direction) {

        // Validate user
        getUser(userId);

        // Validate request parameters
        validatePagination(page, size);
        validateDateRange(fromDate, toDate);
        validateCategory(categoryId);

        // Prepare sorting and pagination
        Sort sort = getExpenseSort(sortBy, direction);
        Pageable pageable = PageRequest.of(page, size, sort);

        // Prepare search criteria
        boolean applySearch = search != null && !search.isBlank();
        String safeSearch = normalizeSearch(search);

        // Prepare category criteria
        boolean applyCategory = categoryId != null;
        Long safeCategoryId = getSafeCategoryId(categoryId);

        // Prepare date criteria
        boolean applyFromDate = fromDate != null;
        LocalDate safeFromDate = getSafeDate(fromDate);

        boolean applyToDate = toDate != null;
        LocalDate safeToDate = getSafeDate(toDate);

        return expenseRepository.findFilteredExpenses(
                userId,
                applySearch,
                safeSearch,
                applyCategory,
                safeCategoryId,
                applyFromDate,
                safeFromDate,
                applyToDate,
                safeToDate,
                pageable
        ).map(ExpenseMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public ExpenseResponse getExpense(
            Long userId, Long expenseId) {

        getUser(userId);

        Expense expense = getExpenseEntity(expenseId, userId);

        return ExpenseMapper.toResponse(expense);
    }

    @Override
    public ExpenseResponse updateExpense(
            Long userId,
            Long expenseId,
            ExpenseRequest request) {

        getUser(userId);

        Expense expense = getExpenseEntity(expenseId, userId);

        Category category = getCategory(
                request.getCategoryId()
        );

        checkDuplicate(request, userId, expenseId);

        ExpenseMapper.updateEntity(
                expense, request, category
        );

        Expense updated = expenseRepository.save(expense);

        log.info(
                "Expense updated | Expense ID: {} | User ID: {}",
                expense.getId(),
                userId
        );

        return ExpenseMapper.toResponse(updated);
    }

    @Override
    public void deleteExpense(Long userId, Long expenseId) {

        getUser(userId);

        Expense expense = expenseRepository.findByIdAndUserIdAndIsDeletedFalse(expenseId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Expense not found"));

        expense.setDeleted(true);

        expenseRepository.save(expense);

        log.info(
                "Expense Soft deleted | Expense ID: {} | User ID: {}",
                expenseId,
                userId
        );
    }

    @Override
    @Transactional(readOnly = true)
    public ExpenseSummaryResponse getMonthlySummary(Long userId, YearMonth month) {

        getUser(userId);

        LocalDate startDate = month.atDay(1);
        LocalDate endDate = month.plusMonths(1).atDay(1);

        BigDecimal total = expenseRepository.getMonthlyTotal(
                userId, startDate, endDate
        );

        List<CategorySummaryResponse> breakdown =
                expenseRepository.getCategorySummary(
                                userId, startDate, endDate
                        )
                        .stream()
                        .map(item -> CategorySummaryResponse.builder()
                                .categoryId(item.getCategoryId())
                                .categoryName(item.getCategoryName())
                                .totalSpent(item.getTotalSpent())
                                .build())
                        .toList();

        return ExpenseSummaryResponse.builder()
                .month(month)
                .totalSpent(total)
                .categoryBreakdown(breakdown)
                .build();
    }
}
