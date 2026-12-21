package com.expensetrack.ExpenseTrack.service;

import com.expensetrack.ExpenseTrack.dto.request.CategoryRequest;
import com.expensetrack.ExpenseTrack.dto.response.CategoryResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface CategoryService {

    List<CategoryResponse> getCategories();

    CategoryResponse createCategory(
            Long adminId,
            String name,
            MultipartFile image
    );

    CategoryResponse updateCategory(
            Long adminId,
            Long categoryId,
            String name,
            MultipartFile image
    );

    void deleteCategory(Long adminId, Long categoryId);
}
