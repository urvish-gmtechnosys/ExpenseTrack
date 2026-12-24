package com.expensetrack.ExpenseTrack.service;

import com.expensetrack.ExpenseTrack.dto.request.UpdateUserRequest;
import com.expensetrack.ExpenseTrack.dto.response.UserResponse;
import com.expensetrack.ExpenseTrack.dto.response.UserStatResponse;
import com.expensetrack.ExpenseTrack.enums.Role;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface UserService {

    Page<UserResponse> getAllUsers(
            String email,
            Role role,
            Pageable pageable);

    UserStatResponse getUserStatistics();

    void deleteUser(Long adminId, Long userId);

    UserResponse updateUser(
            Long adminId,
            Long userId,
            UpdateUserRequest request
    );
}