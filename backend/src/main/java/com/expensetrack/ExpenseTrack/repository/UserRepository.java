package com.expensetrack.ExpenseTrack.repository;


import com.expensetrack.ExpenseTrack.dto.response.UserStatResponse;
import com.expensetrack.ExpenseTrack.entity.User;
import com.expensetrack.ExpenseTrack.enums.Role;
import com.expensetrack.ExpenseTrack.service.specification.UserSpecification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> ,
        JpaSpecificationExecutor<User> {

    boolean existsByEmailIgnoreCaseAndIsDeletedFalse(String email);

    Optional<User> findByEmailIgnoreCase(String email);

    Optional<User> findByEmailIgnoreCaseAndIsDeletedFalse(String email);

    Optional<User> findByIdAndIsDeletedFalse(Long id);

//    List<User> findAllByIsDeletedFalse();

    Page<User> findByIsDeletedFalseAndEmailContainingIgnoreCase(
            String email,
            Pageable pageable
    );

    Page<User> findByEmailContainingIgnoreCase(
            String email,
            Pageable pageable
    );

    @Query(value = """
    SELECT u FROM User u
    WHERE u.isDeleted = false
      AND (
          CAST(:email AS string) IS NULL
          OR LOWER(u.email) LIKE LOWER(
              CONCAT('%', CAST(:email AS string), '%')
          )
      )
      AND (
          CAST(:role AS string) IS NULL
          OR u.role = :role
      )
    """)
    Page<User> searchActiveUsers(
            @Param("email") String email,
            @Param("role") Role role,
            Pageable pageable
    );

    @Query(value = """
    SELECT
        COUNT(*) AS total_users,
        COUNT(*) FILTER (WHERE role = 'ADMIN') AS active_admins,
        COUNT(*) FILTER (WHERE role = 'USER') AS normal_users
    FROM users
    WHERE is_deleted = false
    """, nativeQuery = true)
    UserStatResponse getUserStatistics();
}
