package com.expensetrack.ExpenseTrack.repository;

import com.expensetrack.ExpenseTrack.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CategoryRepository
        extends JpaRepository<Category, Long> {

    List<Category> findAllByUserIdAndIsDeletedFalse(Long userId);

    Optional<Category> findByIdAndUserIdAndIsDeletedFalse(
            Long id,
            Long userId
    );

    boolean existsByNameIgnoreCaseAndUserIdAndIsDeletedFalse(
            String name,
            Long userId
    );

    boolean existsByNameIgnoreCaseAndUserIdAndIdNotAndIsDeletedFalse(
            String name,
            Long userId,
            Long id
    );
}

