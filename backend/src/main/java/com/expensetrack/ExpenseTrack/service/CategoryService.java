package com.expensetrack.ExpenseTrack.service;

import com.expensetrack.ExpenseTrack.dto.request.CategoryRequest;
import com.expensetrack.ExpenseTrack.dto.response.CategoryResponse;

import java.util.List;

public interface CategoryService {

    List<CategoryResponse> getCategories(Long userId);

    CategoryResponse createCategory(
            Long userId,
            CategoryRequest request
    );

    CategoryResponse updateCategory(
            Long userId,
            Long categoryId,
            CategoryRequest request
    );

    void deleteCategory(Long userId, Long categoryId);
}
