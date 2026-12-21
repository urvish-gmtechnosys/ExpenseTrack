package com.expensetrack.ExpenseTrack.repository;

import com.expensetrack.ExpenseTrack.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

    // Get all active categories
    List<Category> findAllByIsDeletedFalseOrderByNameAsc();

    // Check whether category exists by ID
    boolean existsByIdAndIsDeletedFalse(Long id);

    // Find active category by ID
    Optional<Category> findByIdAndIsDeletedFalse(Long id);

    // Check duplicate category name
    boolean existsByNameIgnoreCaseAndIsDeletedFalse(String name);

    // Check duplicate name while excluding current category
    boolean existsByNameIgnoreCaseAndIdNotAndIsDeletedFalse(
            String name,
            Long id
    );
}