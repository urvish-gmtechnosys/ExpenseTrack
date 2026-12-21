//package com.expensetrack.ExpenseTrack.service.impl;
//
//import java.time.LocalDateTime;
//import java.util.List;
//import java.util.Optional;
//
//import static org.junit.jupiter.api.Assertions.assertEquals;
//import static org.junit.jupiter.api.Assertions.assertThrows;
//import static org.junit.jupiter.api.Assertions.assertTrue;
//import org.junit.jupiter.api.Test;
//import org.junit.jupiter.api.extension.ExtendWith;
//import static org.mockito.ArgumentMatchers.any;
//import org.mockito.InjectMocks;
//import org.mockito.Mock;
//import static org.mockito.Mockito.never;
//import static org.mockito.Mockito.verify;
//import static org.mockito.Mockito.when;
//import org.mockito.junit.jupiter.MockitoExtension;
//
//import com.expensetrack.ExpenseTrack.dto.request.CategoryRequest;
//import com.expensetrack.ExpenseTrack.dto.response.CategoryResponse;
//import com.expensetrack.ExpenseTrack.entity.Category;
//import com.expensetrack.ExpenseTrack.entity.User;
//import com.expensetrack.ExpenseTrack.enums.Role;
//import com.expensetrack.ExpenseTrack.exception.DuplicateResourceException;
//import com.expensetrack.ExpenseTrack.exception.ResourceNotFoundException;
//import com.expensetrack.ExpenseTrack.repository.CategoryRepository;
//import com.expensetrack.ExpenseTrack.repository.ExpenseRepository;
//import com.expensetrack.ExpenseTrack.repository.UserRepository;
//
///**
// * Unit tests for {@link CategoryServiceImpl}.
// * Necessary cases are: list, create, duplicate name, update, and delete
// * blocked by existing expenses.
// */
//@ExtendWith(MockitoExtension.class)
//class CategoryServiceImplTest {
//
//    @Mock
//    private CategoryRepository categoryRepository;
//    @Mock
//    private UserRepository userRepository;
//    @Mock
//    private ExpenseRepository expenseRepository;
//
//    @InjectMocks
//    private CategoryServiceImpl categoryService;
//
//    @Test
//    void getCategories_returnsActiveCategories() {
//
//        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleUser()));
//
//        Category food = Category.builder().id(3L).name("Food").user(sampleUser()).build();
//
//        when(categoryRepository.findAllByUserIdAndIsDeletedFalse(1L)).thenReturn(List.of(food));
//
//        List<CategoryResponse> categories = categoryService.getCategories(1L);
//
//        assertEquals(1, categories.size());
//        assertEquals("Food", categories.get(0).getName());
//
//    }
//
//    @Test
//    void createCategory_savesTrimmedName() {
//
//        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleUser()));
//
//        when(categoryRepository.existsByNameIgnoreCaseAndUserIdAndIsDeletedFalse("Food", 1L)).thenReturn(false);
//
//        when(categoryRepository.save(any(Category.class))).thenAnswer(invocation -> {
//            Category saved = invocation.getArgument(0);
//            saved.setId(3L);
//            return saved;
//        });
//
//        CategoryResponse response = categoryService.createCategory(1L, new CategoryRequest("  Food  "));
//
//        assertEquals(3L, response.getId());
//        assertEquals("Food", response.getName());
//    }
//
//    @Test
//    void createCategory_rejectsDuplicateName() {
//
//        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleUser()));
//
//        when(categoryRepository.existsByNameIgnoreCaseAndUserIdAndIsDeletedFalse("Food", 1L)).thenReturn(true);
//
//        assertThrows(DuplicateResourceException.class,
//                () -> categoryService.createCategory(1L, new CategoryRequest("Food")));
//
//        verify(categoryRepository, never()).save(any());
//    }
//
//    @Test
//    void updateCategory_rejectsNameUsedByAnotherCategory() {
//        Category category = Category.builder().id(3L).name("Food").user(sampleUser()).build();
//        when(categoryRepository.findByIdAndUserIdAndIsDeletedFalse(3L, 1L)).thenReturn(Optional.of(category));
//        when(categoryRepository.existsByNameIgnoreCaseAndUserIdAndIdNotAndIsDeletedFalse("Travel", 1L, 3L))
//                .thenReturn(true);
//
//        assertThrows(DuplicateResourceException.class,
//                () -> categoryService.updateCategory(1L, 3L, new CategoryRequest("Travel")));
//    }
//
//    @Test
//    void deleteCategory_isBlockedWhenExpensesExist() {
//        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleUser()));
//        Category category = Category.builder().id(3L).name("Food").user(sampleUser()).build();
//        when(categoryRepository.findByIdAndUserIdAndIsDeletedFalse(3L, 1L)).thenReturn(Optional.of(category));
//        when(expenseRepository.existsByCategoryIdAndUserIdAndIsDeletedFalse(3L, 1L)).thenReturn(true);
//
//        assertThrows(DuplicateResourceException.class, () -> categoryService.deleteCategory(1L, 3L));
//
//        verify(categoryRepository, never()).save(any());
//    }
//
//    @Test
//    void deleteCategory_softDeletesWhenUnused() {
//        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleUser()));
//        Category category = Category.builder().id(3L).name("Food").user(sampleUser()).build();
//        when(categoryRepository.findByIdAndUserIdAndIsDeletedFalse(3L, 1L)).thenReturn(Optional.of(category));
//        when(expenseRepository.existsByCategoryIdAndUserIdAndIsDeletedFalse(3L, 1L)).thenReturn(false);
//
//        categoryService.deleteCategory(1L, 3L);
//
//        assertTrue(category.isDeleted());
//        verify(categoryRepository).save(category);
//    }
//
//    @Test
//    void getCategories_rejectsMissingUser() {
//        when(userRepository.findById(99L)).thenReturn(Optional.empty());
//
//        assertThrows(ResourceNotFoundException.class, () -> categoryService.getCategories(99L));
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
//}
