package com.expensetrack.ExpenseTrack.service.impl;

import com.expensetrack.ExpenseTrack.dto.response.CategoryResponse;
import com.expensetrack.ExpenseTrack.entity.Category;
import com.expensetrack.ExpenseTrack.exception.DuplicateResourceException;
import com.expensetrack.ExpenseTrack.exception.ResourceNotFoundException;
import com.expensetrack.ExpenseTrack.mapper.CategoryMapper;
import com.expensetrack.ExpenseTrack.repository.CategoryRepository;
import com.expensetrack.ExpenseTrack.repository.ExpenseRepository;
import com.expensetrack.ExpenseTrack.service.CategoryImageService;
import com.expensetrack.ExpenseTrack.service.CategoryService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final ExpenseRepository expenseRepository;
    private final CategoryImageService categoryImageService;

    @Override
//    @Transactional(readOnly = true)
    public List<CategoryResponse> getCategories() {

        return categoryRepository
                .findAllByIsDeletedFalseOrderByNameAsc()
                .stream()
                .map(CategoryMapper::toResponse)
                .toList();
    }

    @Override
    public CategoryResponse createCategory(
            Long adminId,
            String name,
            MultipartFile image) {

        String categoryName = validateName(name);

        if (categoryRepository
                .existsByNameIgnoreCaseAndIsDeletedFalse(categoryName)) {

            throw new DuplicateResourceException(
                    "Category already exists: " + categoryName
            );
        }

        String imageName = categoryImageService.saveImage(image, adminId);

        try {
            Category category = Category.builder()
                    .name(categoryName)
                    .imageName(imageName)
                    .imageUrl(categoryImageService.getImageUrl(imageName))
                    .isDeleted(false)
                    .build();

            Category saved = categoryRepository.save(category);

            log.info(
                    "Category created | Category ID: {} | Admin ID: {}",
                    saved.getId(), adminId
            );

            return CategoryMapper.toResponse(saved);

        } catch (RuntimeException ex) {
            categoryImageService.deleteImage(imageName);
            throw ex;
        }
    }

    @Override
    public CategoryResponse updateCategory(
            Long adminId,
            Long categoryId,
            String name,
            MultipartFile image) {

        Category category = categoryRepository
                .findByIdAndIsDeletedFalse(categoryId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Category not found: " + categoryId
                        )
                );

        String categoryName = validateName(name);

        if (categoryRepository
                .existsByNameIgnoreCaseAndIdNotAndIsDeletedFalse(
                        categoryName, categoryId)) {

            throw new DuplicateResourceException(
                    "Another category already uses this name"
            );
        }

        String oldImageName = category.getImageName();
        String newImageName = null;

        if (image != null && !image.isEmpty()) {
            newImageName =
                    categoryImageService.saveImage(image, adminId);
        }

        category.setName(categoryName);

        if (newImageName != null) {
            category.setImageName(newImageName);
            category.setImageUrl(
                    categoryImageService.getImageUrl(newImageName)
            );
        }

        try {
            Category updated = categoryRepository.saveAndFlush(category);

            // Old image cleanup after the new DB state is saved.
            if (newImageName != null && oldImageName != null) {
                categoryImageService.deleteImage(oldImageName);
            }

            log.info(
                    "Category updated | Category ID: {} | Admin ID: {}",
                    categoryId, adminId
            );

            return CategoryMapper.toResponse(updated);

        } catch (RuntimeException ex) {

            if (newImageName != null) {
                categoryImageService.deleteImage(newImageName);
            }

            throw ex;
        }
    }

    @Override
    public void deleteCategory(Long adminId, Long categoryId) {

        Category category = categoryRepository
                .findByIdAndIsDeletedFalse(categoryId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Category not found: " + categoryId
                        )
                );

        boolean hasExpenses =
                expenseRepository.existsByCategoryIdAndIsDeletedFalse(
                        categoryId
                );

        if (hasExpenses) {
            throw new DuplicateResourceException(
                    "Cannot delete this category because expenses are associated with it"
            );
        }

        category.setDeleted(true);
        categoryRepository.save(category);

        log.info(
                "Category deleted | Category ID: {} | Admin ID: {}",
                categoryId, adminId
        );

        // Keep the image file for now. It can be cleaned up safely
        // after the database transaction commits.
    }

    private String validateName(String name) {

        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException(
                    "Category name is required"
            );
        }

        String trimmedName = name.trim();

        if (trimmedName.length() > 100) {
            throw new IllegalArgumentException(
                    "Category name cannot exceed 100 characters"
            );
        }

        return trimmedName;
    }
}