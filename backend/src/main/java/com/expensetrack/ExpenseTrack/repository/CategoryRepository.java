package com.expensetrack.ExpenseTrack.repository;

import com.expensetrack.ExpenseTrack.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CategoryRepository
        extends JpaRepository<Category, Long> {

    List<Category> findAllByUserId(Long userId);

    Optional<Category> findByIdAndUserId(Long id, Long userId);

    boolean existsByNameIgnoreCaseAndUserId(
            String name, Long userId);

    boolean existsByNameIgnoreCaseAndUserIdAndIdNot(
            String name, Long userId, Long id);
}


