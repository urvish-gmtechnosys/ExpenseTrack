
package com.expensetrack.ExpenseTrack.repository;

import com.expensetrack.ExpenseTrack.entity.Expense;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ExpenseRepository
        extends JpaRepository<Expense, Long> {

    Optional<Expense> findByIdAndUserId(Long id, Long userId);

    boolean existsByCategoryIdAndUserId(
            Long categoryId, Long userId);

    boolean existsByTitleIgnoreCaseAndAmountAndExpenseDateAndCategoryIdAndUserId(
            String title,
            BigDecimal amount,
            LocalDate expenseDate,
            Long categoryId,
            Long userId
    );

    boolean existsByTitleIgnoreCaseAndAmountAndExpenseDateAndCategoryIdAndUserIdAndIdNot(
            String title,
            BigDecimal amount,
            LocalDate expenseDate,
            Long categoryId,
            Long userId,
            Long id
    );

    @Query("""
        SELECT e FROM Expense e
        WHERE e.user.id = :userId
        AND (:categoryId IS NULL OR e.category.id = :categoryId)
        AND (:fromDate IS NULL OR e.expenseDate >= :fromDate)
        AND (:toDate IS NULL OR e.expenseDate <= :toDate)
    """)
    Page<Expense> findFilteredExpenses(
            @Param("userId") Long userId,
            @Param("categoryId") Long categoryId,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate,
            Pageable pageable
    );

    @Query("""
        SELECT COALESCE(SUM(e.amount), 0)
        FROM Expense e
        WHERE e.user.id = :userId
        AND e.expenseDate >= :startDate
        AND e.expenseDate < :endDate
    """)
    BigDecimal getMonthlyTotal(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    @Query("""
        SELECT
            e.category.id AS categoryId,
            e.category.name AS categoryName,
            SUM(e.amount) AS totalSpent
        FROM Expense e
        WHERE e.user.id = :userId
        AND e.expenseDate >= :startDate
        AND e.expenseDate < :endDate
        GROUP BY e.category.id, e.category.name
        ORDER BY SUM(e.amount) DESC
    """)
    List<CategoryExpenseProjection> getCategorySummary(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
}
