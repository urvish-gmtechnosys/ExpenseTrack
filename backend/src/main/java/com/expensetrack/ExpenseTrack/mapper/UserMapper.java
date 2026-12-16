package com.expensetrack.ExpenseTrack.mapper;


import com.expensetrack.ExpenseTrack.dto.response.UserResponse;
import com.expensetrack.ExpenseTrack.entity.User;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    public UserResponse toResponse(User user) {

        return UserResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
