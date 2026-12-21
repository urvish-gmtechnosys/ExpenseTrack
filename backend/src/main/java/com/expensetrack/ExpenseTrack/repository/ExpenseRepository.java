package com.expensetrack.ExpenseTrack.repository;

import com.expensetrack.ExpenseTrack.entity.Expense;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    Page<Expense> findAllByIsDeletedFalse(Pageable pageable);

    List<Expense> findByUserIdAndIsDeletedFalse(Long userId);

    boolean existsByCategoryIdAndIsDeletedFalse(Long categoryId);

    Optional<Expense> findByIdAndUserIdAndIsDeletedFalse(
            Long id,
            Long userId
    );

    boolean existsByCategoryIdAndUserIdAndIsDeletedFalse(
            Long categoryId,
            Long userId
    );

    boolean existsByTitleIgnoreCaseAndAmountAndExpenseDateAndCategoryIdAndUserIdAndIsDeletedFalse(
            String title,
            BigDecimal amount,
            LocalDate expenseDate,
            Long categoryId,
            Long userId
    );

    boolean existsByTitleIgnoreCaseAndAmountAndExpenseDateAndCategoryIdAndUserIdAndIdNotAndIsDeletedFalse(
            String title,
            BigDecimal amount,
            LocalDate expenseDate,
            Long categoryId,
            Long userId,
            Long id
    );

    @Query(
            value = """
                SELECT e
                FROM Expense e
                WHERE e.user.id = :userId
                  AND e.isDeleted = false
                  AND (
                      :search IS NULL
                      OR LOWER(e.title) LIKE CONCAT('%', LOWER(:search), '%')
                      OR (
                          e.notes IS NOT NULL
                          AND LOWER(e.notes) LIKE CONCAT('%', LOWER(:search), '%')
                      )
                  )
                  AND (:categoryId IS NULL OR e.category.id = :categoryId)
                  AND (:fromDate IS NULL OR e.expenseDate >= :fromDate)
                  AND (:toDate IS NULL OR e.expenseDate <= :toDate)
                """,
            countQuery = """
                SELECT COUNT(e)
                FROM Expense e
                WHERE e.user.id = :userId
                  AND e.isDeleted = false
                  AND (
                      :search IS NULL
                      OR LOWER(e.title) LIKE CONCAT('%', LOWER(:search), '%')
                      OR (
                          e.notes IS NOT NULL
                          AND LOWER(e.notes) LIKE CONCAT('%', LOWER(:search), '%')
                      )
                  )
                  AND (:categoryId IS NULL OR e.category.id = :categoryId)
                  AND (:fromDate IS NULL OR e.expenseDate >= :fromDate)
                  AND (:toDate IS NULL OR e.expenseDate <= :toDate)
                """
    )
    Page<Expense> searchExpenses(
            @Param("userId") Long userId,
            @Param("search") String search,
            @Param("categoryId") Long categoryId,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate,
            Pageable pageable
    );

    @Query("""
        SELECT COALESCE(SUM(e.amount), 0)
        FROM Expense e
        WHERE e.user.id = :userId
          AND e.isDeleted = false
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
          AND e.isDeleted = false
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

//     Filtered expenses
@Query("""
    SELECT e FROM Expense e
    WHERE e.user.id = :userId
      AND e.isDeleted = false

      AND (
          :applySearch = false
          OR LOWER(e.title) LIKE CONCAT('%', LOWER(:search), '%')
      )

      AND (
          :applyCategory = false
          OR e.category.id = :categoryId
      )

      AND (
          :applyFromDate = false
          OR e.expenseDate >= :fromDate
      )

      AND (
          :applyToDate = false
          OR e.expenseDate <= :toDate
      )
    """)
Page<Expense> findFilteredExpenses(
        @Param("userId") Long userId,

        @Param("applySearch") boolean applySearch,
        @Param("search") String search,

        @Param("applyCategory") boolean applyCategory,
        @Param("categoryId") Long categoryId,

        @Param("applyFromDate") boolean applyFromDate,
        @Param("fromDate") LocalDate fromDate,

        @Param("applyToDate") boolean applyToDate,
        @Param("toDate") LocalDate toDate,

        Pageable pageable
);



}