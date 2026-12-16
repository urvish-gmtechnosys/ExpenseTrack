package com.expensetrack.ExpenseTrack.service.impl;

import com.expensetrack.ExpenseTrack.entity.User;
import com.expensetrack.ExpenseTrack.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CurrentUserServiceImpl {

    private final UserRepository userRepository;

    public Long getCurrentUserId() {

        String email = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new RuntimeException("Authenticated user not found")
                );

        return user.getId();
    }

}
