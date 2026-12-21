//package com.expensetrack.ExpenseTrack.service.impl;
//
//import com.expensetrack.ExpenseTrack.dto.request.ExpenseRequest;
//import com.expensetrack.ExpenseTrack.dto.response.ExpenseResponse;
//import com.expensetrack.ExpenseTrack.dto.response.ExpenseSummaryResponse;
//import com.expensetrack.ExpenseTrack.entity.Category;
//import com.expensetrack.ExpenseTrack.entity.Expense;
//import com.expensetrack.ExpenseTrack.entity.User;
//import com.expensetrack.ExpenseTrack.enums.Role;
//import com.expensetrack.ExpenseTrack.exception.DuplicateResourceException;
//import com.expensetrack.ExpenseTrack.exception.ResourceNotFoundException;
//import com.expensetrack.ExpenseTrack.repository.CategoryExpenseProjection;
//import com.expensetrack.ExpenseTrack.repository.CategoryRepository;
//import com.expensetrack.ExpenseTrack.repository.ExpenseRepository;
//import com.expensetrack.ExpenseTrack.repository.UserRepository;
//import org.junit.jupiter.api.Test;
//import org.junit.jupiter.api.extension.ExtendWith;
//import org.mockito.InjectMocks;
//import org.mockito.Mock;
//import org.mockito.junit.jupiter.MockitoExtension;
//import org.springframework.data.domain.PageImpl;
//import org.springframework.data.domain.Pageable;
//
//import java.math.BigDecimal;
//import java.time.LocalDate;
//import java.time.LocalDateTime;
//import java.time.YearMonth;
//import java.util.List;
//import java.util.Optional;
//
//import static org.junit.jupiter.api.Assertions.assertEquals;
//import static org.junit.jupiter.api.Assertions.assertThrows;
//import static org.junit.jupiter.api.Assertions.assertTrue;
//import static org.mockito.ArgumentMatchers.any;
//import static org.mockito.ArgumentMatchers.eq;
//import static org.mockito.Mockito.never;
//import static org.mockito.Mockito.verify;
//import static org.mockito.Mockito.when;
//
///**
// * Unit tests for {@link ExpenseServiceImpl}.
// * Covers create, duplicate detection, paging rules, soft delete,
// * and the monthly summary. The database is not involved.
// */
//@ExtendWith(MockitoExtension.class)
//class ExpenseServiceImplTest {
//
//    @Mock
//    private ExpenseRepository expenseRepository;
//    @Mock
//    private CategoryRepository categoryRepository;
//    @Mock
//    private UserRepository userRepository;
//    @Mock
//    private CurrentUserServiceImpl currentUserService;
//
//    @InjectMocks
//    private ExpenseServiceImpl expenseService;
//
//    @Test
//    void createExpense_savesWhenUserAndCategoryExist() {
//        ExpenseRequest request = request("Lunch", new BigDecimal("12.50"), LocalDate.of(2026, 12, 1), 5L);
//        when(userRepository.findByIdAndIsDeletedFalse(1L)).thenReturn(Optional.of(sampleUser()));
//        when(categoryRepository.findByIdAndUserIdAndIsDeletedFalse(5L, 1L))
//                .thenReturn(Optional.of(sampleCategory()));
//        when(expenseRepository.existsByTitleIgnoreCaseAndAmountAndExpenseDateAndCategoryIdAndUserIdAndIsDeletedFalse(
//                "Lunch", request.getAmount(), request.getExpenseDate(), 5L, 1L
//        )).thenReturn(false);
//        when(expenseRepository.save(any(Expense.class))).thenAnswer(invocation -> {
//            Expense saved = invocation.getArgument(0);
//            saved.setId(20L);
//            return saved;
//        });
//
//        ExpenseResponse response = expenseService.createExpense(1L, request);
//
//        assertEquals(20L, response.getId());
//        assertEquals("Lunch", response.getTitle());
//        assertEquals("Food", response.getCategoryName());
//    }
//
//    @Test
//    void createExpense_rejectsDuplicate() {
//        ExpenseRequest request = request("Lunch", new BigDecimal("12.50"), LocalDate.of(2026, 12, 1), 5L);
//        when(userRepository.findByIdAndIsDeletedFalse(1L)).thenReturn(Optional.of(sampleUser()));
//        when(categoryRepository.findByIdAndUserIdAndIsDeletedFalse(5L, 1L))
//                .thenReturn(Optional.of(sampleCategory()));
//        when(expenseRepository.existsByTitleIgnoreCaseAndAmountAndExpenseDateAndCategoryIdAndUserIdAndIsDeletedFalse(
//                "Lunch", request.getAmount(), request.getExpenseDate(), 5L, 1L
//        )).thenReturn(true);
//
//        assertThrows(DuplicateResourceException.class, () -> expenseService.createExpense(1L, request));
//
//        verify(expenseRepository, never()).save(any());
//    }
//
//    @Test
//    void getExpenses_rejectsInvalidPageSize() {
//        when(userRepository.findByIdAndIsDeletedFalse(1L)).thenReturn(Optional.of(sampleUser()));
//
//        assertThrows(RuntimeException.class, () -> expenseService.getExpenses(
//                1L, null, null, null, null, 0, 0, "expenseDate", "desc"
//        ));
//    }
//
//    @Test
//    void getExpenses_returnsFilteredPage() {
//        when(userRepository.findByIdAndIsDeletedFalse(1L)).thenReturn(Optional.of(sampleUser()));
//        Expense expense = Expense.builder()
//                .id(20L)
//                .title("Lunch")
//                .amount(new BigDecimal("12.50"))
//                .expenseDate(LocalDate.of(2026, 12, 1))
//                .category(sampleCategory())
//                .user(sampleUser())
//                .createdAt(LocalDateTime.now())
//                .updatedAt(LocalDateTime.now())
//                .build();
//        when(expenseRepository.findFilteredExpenses(
//                eq(1L),
//                eq(false),
//                eq(""),
//                eq(false),
//                eq(-1L),
//                eq(false),
//                eq(LocalDate.of(2000, 1, 1)),
//                eq(false),
//                eq(LocalDate.of(2000, 1, 1)),
//                any(Pageable.class)
//        )).thenReturn(new PageImpl<>(List.of(expense)));
//
//        var page = expenseService.getExpenses(
//                1L, "  ", null, null, null, 0, 10, "expenseDate", "desc"
//        );
//
//        assertEquals(1, page.getTotalElements());
//        assertEquals("Lunch", page.getContent().get(0).getTitle());
//    }
//
//    @Test
//    void getExpense_rejectsMissingExpense() {
//        when(userRepository.findByIdAndIsDeletedFalse(1L)).thenReturn(Optional.of(sampleUser()));
//        when(expenseRepository.findByIdAndUserIdAndIsDeletedFalse(99L, 1L)).thenReturn(Optional.empty());
//
//        assertThrows(ResourceNotFoundException.class, () -> expenseService.getExpense(1L, 99L));
//    }
//
//    @Test
//    void deleteExpense_softDeletesOwnedExpense() {
//        Expense expense = Expense.builder()
//                .id(20L)
//                .title("Lunch")
//                .amount(new BigDecimal("12.50"))
//                .expenseDate(LocalDate.of(2026, 12, 1))
//                .category(sampleCategory())
//                .user(sampleUser())
//                .build();
//        when(userRepository.findByIdAndIsDeletedFalse(1L)).thenReturn(Optional.of(sampleUser()));
//        when(expenseRepository.findByIdAndUserIdAndIsDeletedFalse(20L, 1L)).thenReturn(Optional.of(expense));
//
//        expenseService.deleteExpense(1L, 20L);
//
//        assertTrue(expense.isDeleted());
//        verify(expenseRepository).save(expense);
//    }
//
//    @Test
//    void getMonthlySummary_buildsTotalAndBreakdown() {
//        when(userRepository.findByIdAndIsDeletedFalse(1L)).thenReturn(Optional.of(sampleUser()));
//        when(expenseRepository.getMonthlyTotal(1L, LocalDate.of(2026, 12, 1), LocalDate.of(2027, 1, 1)))
//                .thenReturn(new BigDecimal("40.00"));
//        when(expenseRepository.getCategorySummary(1L, LocalDate.of(2026, 12, 1), LocalDate.of(2027, 1, 1)))
//                .thenReturn(List.of(projection(5L, "Food", new BigDecimal("40.00"))));
//
//        ExpenseSummaryResponse summary = expenseService.getMonthlySummary(1L, YearMonth.of(2026, 12));
//
//        assertEquals(YearMonth.of(2026, 12), summary.getMonth());
//        assertEquals(new BigDecimal("40.00"), summary.getTotalSpent());
//        assertEquals("Food", summary.getCategoryBreakdown().get(0).getCategoryName());
//    }
//
//    private ExpenseRequest request(String title, BigDecimal amount, LocalDate date, Long categoryId) {
//        return new ExpenseRequest(title, amount, date, "note", categoryId);
//    }
//
//    private User sampleUser() {
//        return User.builder()
//                .id(1L)
//                .fullName("Urvish Patel")
//                .email("user@mail.com")
//                .password("hashed")
//                .role(Role.USER)
//                .createdAt(LocalDateTime.now())
//                .build();
//    }
//
//    private Category sampleCategory() {
//        return Category.builder().id(5L).name("Food").user(sampleUser()).build();
//    }
//
//    private CategoryExpenseProjection projection(Long id, String name, BigDecimal total) {
//        return new CategoryExpenseProjection() {
//            @Override
//            public Long getCategoryId() {
//                return id;
//            }
//
//            @Override
//            public String getCategoryName() {
//                return name;
//            }
//
//            @Override
//            public BigDecimal getTotalSpent() {
//                return total;
//            }
//        };
//    }
//}
