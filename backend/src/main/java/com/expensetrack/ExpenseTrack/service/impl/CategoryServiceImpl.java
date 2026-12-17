package com.expensetrack.ExpenseTrack.service.impl;

import com.expensetrack.ExpenseTrack.dto.request.CategoryRequest;
import com.expensetrack.ExpenseTrack.dto.response.CategoryResponse;

import com.expensetrack.ExpenseTrack.entity.*;
import com.expensetrack.ExpenseTrack.exception.*;

import com.expensetrack.ExpenseTrack.mapper.CategoryMapper;
import com.expensetrack.ExpenseTrack.repository.*;
import com.expensetrack.ExpenseTrack.service.CategoryService;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final ExpenseRepository expenseRepository;

    private User getUser(Long userId) {

        return userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with ID: " + userId
                        )
                );
    }

    private Category getCategory(Long categoryId, Long userId) {

        return categoryRepository
                .findByIdAndUserIdAndIsDeletedFalse(categoryId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Category not found with ID: " + categoryId
                        )
                );
    }

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponse> getCategories(Long userId) {

        getUser(userId);

        return categoryRepository
                .findAllByUserIdAndIsDeletedFalse(userId)
                .stream()
                .map(CategoryMapper::toResponse)
                .toList();
    }

    @Override
    public CategoryResponse createCategory(
            Long userId,
            CategoryRequest request) {

        User user = getUser(userId);

        String name = request.getName().trim();

        if (categoryRepository.existsByNameIgnoreCaseAndUserIdAndIsDeletedFalse(
                name, userId)) {

            throw new DuplicateResourceException(
                    "Category already exists: " + name
            );
        }

        Category category = CategoryMapper.toEntity(request, user);

        Category saved = categoryRepository.save(category);

        log.info("Category created | Category ID: {} | User ID: {}",
                saved.getId(), userId);

        return CategoryMapper.toResponse(saved);
    }

    @Override
    public CategoryResponse updateCategory(Long userId,Long categoryId,CategoryRequest request) {

        Category category = getCategory(categoryId, userId);

        String name = request.getName().trim();

        if (categoryRepository
                .existsByNameIgnoreCaseAndUserIdAndIdNotAndIsDeletedFalse(
                        name, userId, categoryId)) {

            throw new DuplicateResourceException(
                    "Another category already uses this name"
            );
        }

        CategoryMapper.updateEntity(category, request);

        Category updated = categoryRepository.save(category);

        log.info("Category updated | Category ID: {} | User ID: {}",
                category.getId(), userId);

        return CategoryMapper.toResponse(updated);
    }

    @Override
    public void deleteCategory(Long userId, Long categoryId) {

        getUser(userId);

        Category category = categoryRepository
                .findByIdAndUserIdAndIsDeletedFalse(categoryId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Category not found"));


        boolean hasExpenses =
                expenseRepository.existsByCategoryIdAndUserIdAndIsDeletedFalse(
                        categoryId, userId
                );

        if (hasExpenses) {
            throw new DuplicateResourceException(
                    "Cannot delete category because it contains expenses"
            );
        }

        log.info("Category deleted | Category ID: {} | User ID: {}",
                categoryId, userId);

        category.setDeleted(true);

        categoryRepository.save(category);

    }
}
