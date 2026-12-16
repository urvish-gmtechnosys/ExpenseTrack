package com.expensetrack.ExpenseTrack.service.impl;

import com.expensetrack.ExpenseTrack.dto.request.UpdateUserRequest;
import com.expensetrack.ExpenseTrack.dto.response.UserResponse;
import com.expensetrack.ExpenseTrack.entity.User;
import com.expensetrack.ExpenseTrack.enums.Role;
import com.expensetrack.ExpenseTrack.exception.ResourceNotFoundException;
import com.expensetrack.ExpenseTrack.mapper.UserMapper;
import com.expensetrack.ExpenseTrack.repository.UserRepository;
import com.expensetrack.ExpenseTrack.service.UserService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    @Override
    public List<UserResponse> getAllUsers() {

        return userRepository.findAllByIsDeletedFalse()
                .stream()
                .map(userMapper::toResponse)
                .toList();
    }

    @Override
    public UserResponse updateUser(
            Long adminId,
            Long userId,
            UpdateUserRequest request
    ) {

        // Prevent admin from changing their own role
        if (adminId.equals(userId)) {
            throw new IllegalArgumentException(
                    "You cannot modify your own account"
            );
        }

        User user = userRepository.findByIdAndIsDeletedFalse(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found")
                );

        user.setFullName(request.getFullName().trim());
        user.setRole(Role.valueOf(request.getRole()));

        User updated = userRepository.save(user);

        log.info(
                "User updated by admin | User ID: {} | Admin ID: {} | Role: {}",
                userId,
                adminId,
                updated.getRole()
        );

        return userMapper.toResponse(updated);
    }

    @Override
    public void deleteUser(Long adminId, Long userId) {

        // Prevent admin from deleting their own account
        if (adminId.equals(userId)) {
            throw
                    new IllegalArgumentException(
                    "You cannot delete your own account"
            );
        }

        User user = userRepository.findByIdAndIsDeletedFalse(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found")
                );

        user.setDeleted(true);

        userRepository.save(user);

        log.info(
                "User soft deleted by admin | User ID: {} | Admin ID: {}",
                userId,
                adminId
        );

    }


}
