
package com.expensetrack.ExpenseTrack.mapper;

import com.expensetrack.ExpenseTrack.dto.request.CategoryRequest;
import com.expensetrack.ExpenseTrack.dto.response.CategoryResponse;
import com.expensetrack.ExpenseTrack.entity.Category;
import com.expensetrack.ExpenseTrack.entity.User;

public class CategoryMapper {

    private CategoryMapper() {}

    public static Category toEntity(
            CategoryRequest request,
            User user) {

        return Category.builder()
                .name(request.getName().trim())
                .build();
    }

    public static void updateEntity(
            Category category,
            CategoryRequest request) {

        category.setName(request.getName().trim());
    }

    public static CategoryResponse toResponse(Category category) {

        return CategoryResponse.builder()
                .id(category.getId())
                .name(category.getName())
                .imageName(category.getImageName())
                .imageUrl(category.getImageUrl())
                .build();
    }
}
