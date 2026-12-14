package com.expensetrack.ExpenseTrack.mapper;


import com.expensetrack.ExpenseTrack.dto.response.UserResponse;
import com.expensetrack.ExpenseTrack.entity.User;

public class UserMapper {

    private UserMapper() {}

    public static UserResponse toResponse(User user) {

        return UserResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
