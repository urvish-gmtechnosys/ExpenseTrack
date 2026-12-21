package com.expensetrack.ExpenseTrack.controller;

import com.expensetrack.ExpenseTrack.dto.response.ApiResponse;
import com.expensetrack.ExpenseTrack.dto.response.CategoryResponse;
//import com.expensetrack.ExpenseTrack.service.CategoryService;
import com.expensetrack.ExpenseTrack.service.impl.CategoryServiceImpl;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("${api.endpoints.base-path}${api.endpoints.categories}")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryServiceImpl categoryService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> getCategories() {

        List<CategoryResponse> categories =
                categoryService.getCategories();

        return ResponseEntity.ok(
                ApiResponse.<List<CategoryResponse>>builder()
                        .success(true)
                        .message("Categories retrieved successfully")
                        .data(categories)
                        .build()
        );
    }
}