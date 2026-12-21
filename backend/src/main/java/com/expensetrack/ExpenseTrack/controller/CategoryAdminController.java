package com.expensetrack.ExpenseTrack.controller;


import com.expensetrack.ExpenseTrack.dto.response.ApiResponse;
import com.expensetrack.ExpenseTrack.dto.response.CategoryResponse;
import com.expensetrack.ExpenseTrack.service.CategoryService;
import com.expensetrack.ExpenseTrack.service.impl.CurrentUserServiceImpl;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/admin/categories")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class CategoryAdminController {

    private final CategoryService categoryService;
    private final CurrentUserServiceImpl currentUserService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> getCategories() {

        return ResponseEntity.ok(
                ApiResponse.<List<CategoryResponse>>builder()
                        .success(true)
                        .message("Categories retrieved successfully")
                        .data(categoryService.getCategories())
                        .build()
        );
    }

    @PostMapping(
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ApiResponse<CategoryResponse>> createCategory(
            @RequestPart("name") String name,
            @RequestPart("image") MultipartFile image) {

        Long adminId = currentUserService.getCurrentUserId();

        CategoryResponse category =
                categoryService.createCategory(adminId, name, image);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.<CategoryResponse>builder()
                        .success(true)
                        .message("Category created successfully")
                        .data(category)
                        .build());
    }

    @PutMapping(
            value = "/{id}",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ApiResponse<CategoryResponse>> updateCategory(
            @PathVariable Long id,
            @RequestPart("name") String name,
            @RequestPart(value = "image", required = false)
            MultipartFile image) {

        Long adminId = currentUserService.getCurrentUserId();

        CategoryResponse category =
                categoryService.updateCategory(adminId, id, name, image);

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

        Long adminId = currentUserService.getCurrentUserId();

        categoryService.deleteCategory(adminId, id);

        return ResponseEntity.ok(
                ApiResponse.<Void>builder()
                        .success(true)
                        .message("Category deleted successfully")
                        .build()
        );
    }
}