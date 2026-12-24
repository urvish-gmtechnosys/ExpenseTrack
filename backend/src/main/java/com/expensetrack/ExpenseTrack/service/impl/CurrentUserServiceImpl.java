package com.expensetrack.ExpenseTrack.service.impl;

import com.expensetrack.ExpenseTrack.entity.User;
import com.expensetrack.ExpenseTrack.exception.UserNotAuthenticatedException;
import com.expensetrack.ExpenseTrack.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CurrentUserServiceImpl {

    private final UserRepository userRepository;

    public Long getCurrentUserId(){

        Authentication authentication = SecurityContextHolder
                .getContext()
                .getAuthentication();

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                authentication instanceof AnonymousAuthenticationToken) {
            throw new UserNotAuthenticatedException("User is not authenticated");
        }

        String email = authentication.getName();

        User user = userRepository
                .findByEmailIgnoreCaseAndIsDeletedFalse(email)
                .orElseThrow(() ->
                        new RuntimeException("Authenticated user not found: " + email)
                );

        return user.getId();

    }

}
