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

    private Category getCategory(Long categoryId, Long userId) {

        return categoryRepository
                .findByIdAndUserIdAndIsDeletedFalse(categoryId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Category not found or does not belong to you"
                        )
                );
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

        Category category = getCategory( request.getCategoryId(), userId );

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

//    @Override
//    public Page<ExpenseResponse> getExpenses(
//            Long userId,
//            String search,
//            Long categoryId,
//            LocalDate from,
//            LocalDate to,
//            int page,
//            int size,
//            String sortBy,
//            String direction
//    ) {
////        Long userId = currentUserService.getCurrentUserId();
//
//        // Normalize search input
//        String keyword = (search == null || search.isBlank())
//                ? null
//                : search.trim();
//
//        // Validate pagination
//        int pageSize = Math.min(Math.max(size, 1), 100);
//        int pageNumber = Math.max(page, 0);
//
//        // Allow only supported sorting fields
//        Set<String> allowedSortFields = Set.of(
//                "expenseDate",
//                "title",
//                "amount",
//                "createdAt"
//        );
//
//        String sortField = allowedSortFields.contains(sortBy)
//                ? sortBy
//                : "expenseDate";
//
//        Sort.Direction sortDirection =
//                "asc".equalsIgnoreCase(direction)
//                        ? Sort.Direction.ASC
//                        : Sort.Direction.DESC;
//
//        Pageable pageable = PageRequest.of(
//                pageNumber,
//                pageSize,
//                Sort.by(sortDirection, sortField).and(
//                        Sort.by(Sort.Direction.DESC, "id")
//                )
//        );
//
//        return expenseRepository.searchExpenses(
//                userId,
//                keyword,
//                categoryId,
//                from,
//                to,
//                pageable
//        ).map(ExpenseMapper::toResponse);
//    }



    @Override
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

        getUser(userId);

        if (page < 0) {
            throw new RuntimeException(
                    "Page number cannot be negative"
            );
        }

        if (size < 1 || size > 100) {
            throw new RuntimeException(
                    "Page size must be between 1 and 100"
            );
        }

        if (fromDate != null && toDate != null && fromDate.isAfter(toDate)) {
            throw new RuntimeException(
                    "From date cannot be after to date"
            );
        }

        if (categoryId != null) {
            getCategory(categoryId, userId);
        }

        // Allow only known sortable fields
        List<String> allowedSortFields =
                List.of("id", "title", "amount", "expenseDate", "createdAt");

        if (!allowedSortFields.contains(sortBy)) {
            throw new RuntimeException("Invalid sort field");
        }

        Sort sort = direction.equalsIgnoreCase("asc")
                ? Sort.by(sortBy).ascending()
                : direction.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : null;

        if (sort == null) {
            throw new RuntimeException(
                    "Direction must be asc or desc"
            );
        }

        String keyword = (search == null || search.isBlank())
                ? null
                : search.trim();

        Pageable pageable = PageRequest.of(page, size, sort);

        System.out.println(keyword +" === " +fromDate +" === "+ toDate);

        // Validate date range
        if (fromDate != null && toDate != null
                && !toDate.isAfter(fromDate)) {
            throw new IllegalArgumentException(
                    "To date must be greater than From date"
            );
        }

        // Search defaults
        boolean applySearch =
                search != null && !search.trim().isEmpty();

        String safeSearch =
                applySearch ? search.trim() : "";

        // Category defaults
        boolean applyCategory = categoryId != null;

        Long safeCategoryId =
                applyCategory ? categoryId : -1L;

        // From date defaults
        boolean applyFromDate = fromDate != null;

        LocalDate safeFromDate =
                applyFromDate ? fromDate : LocalDate.of(2000, 1, 1);

        // To date defaults
        boolean applyToDate = toDate != null;

        LocalDate safeToDate =
                applyToDate ? toDate : LocalDate.of(2000, 1, 1);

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
                request.getCategoryId(), userId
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

        Expense expense = expenseRepository
                .findByIdAndUserIdAndIsDeletedFalse(expenseId, userId)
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
