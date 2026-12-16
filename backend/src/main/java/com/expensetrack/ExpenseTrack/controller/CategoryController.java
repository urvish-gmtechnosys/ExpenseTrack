package com.expensetrack.ExpenseTrack.controller;

import com.expensetrack.ExpenseTrack.dto.request.CategoryRequest;
import com.expensetrack.ExpenseTrack.dto.response.*;

import com.expensetrack.ExpenseTrack.service.CategoryService;

import com.expensetrack.ExpenseTrack.service.impl.CurrentUserServiceImpl;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("${api.endpoints.base-path}${api.endpoints.categories}")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;
    private final CurrentUserServiceImpl currentUserService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> getCategories() {

        Long userId = currentUserService.getCurrentUserId();

        List<CategoryResponse> categories =
                categoryService.getCategories(userId);

        return ResponseEntity.ok(
                ApiResponse.<List<CategoryResponse>>builder()
                        .success(true)
                        .message("Categories retrieved successfully")
                        .data(categories)
                        .build()
        );
    }

    @PostMapping
    public ResponseEntity<ApiResponse<CategoryResponse>> createCategory(
            @Valid @RequestBody CategoryRequest request) {

        Long userId = currentUserService.getCurrentUserId();

        CategoryResponse category =
                categoryService.createCategory(userId, request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.<CategoryResponse>builder()
                        .success(true)
                        .message("Category created successfully")
                        .data(category)
                        .build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<CategoryResponse>> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody CategoryRequest request) {

        Long userId = currentUserService.getCurrentUserId();

        CategoryResponse category =
                categoryService.updateCategory(userId, id, request);

        return ResponseEntity.ok(
                ApiResponse.<CategoryResponse>builder()
                        .success(true)
                        .message("Category updated successfully")
                        .data(category)
                        .build()
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCategory(
            @PathVariable Long id) {

        Long userId = currentUserService.getCurrentUserId();

        categoryService.deleteCategory(userId, id);

        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .message("Category deleted successfully")
                        .build()
        );
    }
}
