package com.expensetrack.ExpenseTrack.service;

import com.expensetrack.ExpenseTrack.dto.request.UpdateUserRequest;
import com.expensetrack.ExpenseTrack.dto.response.UserResponse;
import java.util.List;

public interface UserService {

    List<UserResponse> getAllUsers();

    void deleteUser(Long adminId, Long userId);

    UserResponse updateUser(
            Long adminId,
            Long userId,
            UpdateUserRequest request
    );
}