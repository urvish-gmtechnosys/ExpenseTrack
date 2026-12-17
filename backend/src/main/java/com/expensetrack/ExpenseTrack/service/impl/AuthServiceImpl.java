package com.expensetrack.ExpenseTrack.service.impl;

import com.expensetrack.ExpenseTrack.dto.request.*;
import com.expensetrack.ExpenseTrack.dto.response.AuthResponse;
import com.expensetrack.ExpenseTrack.dto.response.LoginDetails;
import com.expensetrack.ExpenseTrack.dto.response.UserResponse;
import com.expensetrack.ExpenseTrack.entity.*;
import com.expensetrack.ExpenseTrack.enums.Role;
import com.expensetrack.ExpenseTrack.exception.DuplicateResourceException;
import com.expensetrack.ExpenseTrack.exception.InvalidCredentialsException;
import com.expensetrack.ExpenseTrack.exception.ResourceNotFoundException;
import com.expensetrack.ExpenseTrack.repository.UserRepository;
import com.expensetrack.ExpenseTrack.security.JwtService;
import com.expensetrack.ExpenseTrack.service.AuthService;

import com.expensetrack.ExpenseTrack.service.EmailService;
import com.expensetrack.ExpenseTrack.util.LoginDetailsFactory;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UserDetails;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final LoginDetailsFactory loginDetailsFactory;

    @Override
    public AuthResponse register(RegisterRequest request) {

        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmailIgnoreCaseAndIsDeletedFalse(email)) {
            throw new DuplicateResourceException(
                    "Email is already registered"
            );
        }

        User user = new User();

        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.USER);
        user.setCreatedAt(LocalDateTime.now());

        User savedUser = userRepository.save(user);
        log.info("[MAIL][REGISTER] User saved id={} email={}. Starting welcome email.",
                savedUser.getId(), savedUser.getEmail());

        try {
            emailService.sendWelcomeEmail(
                    savedUser.getEmail(),
                    savedUser.getFullName()
            );
            log.info("[MAIL][REGISTER] Welcome email call returned for {}", savedUser.getEmail());
        } catch (Exception ex) {
            log.error("[MAIL][REGISTER] Welcome email threw after user save. email={}",
                    savedUser.getEmail(), ex);
        }

        UserDetails userDetails =
                org.springframework.security.core.userdetails.User
                        .withUsername(user.getEmail())
                        .password(user.getPassword())
                        .authorities("ROLE_USER")
                        .build();

        String token = jwtService.generateToken(userDetails);

        return new AuthResponse(token,"Registration Successful");
    }


    @Override
    public AuthResponse login(LoginRequest request ,
                              HttpServletRequest httpRequest) {

        try {
            Authentication authentication =
                    authenticationManager.authenticate(
                            new UsernamePasswordAuthenticationToken(
                                    request.getEmail().trim(),
                                    request.getPassword()
                            )
                    );

            UserDetails userDetails = (UserDetails) authentication.getPrincipal();

            String token = jwtService.generateToken(userDetails);

            User user = userRepository
                    .findByEmailIgnoreCaseAndIsDeletedFalse(request.getEmail().trim())
                    .orElseThrow(() ->
                            new ResourceNotFoundException("User not found")
                    );

            LoginDetails details;
            try {
                details = loginDetailsFactory.create(httpRequest);
            } catch (Exception ex) {
                log.error("[MAIL][LOGIN] Failed to build login details. email={}",
                        user.getEmail(), ex);
                details = null;
            }

            log.info("[MAIL][LOGIN] Auth succeeded for {}. Starting login notification email.",
                    user.getEmail());

            try {
                emailService.sendLoginNotification(
                        user.getEmail(),
                        user.getFullName(),
                        details
                );
                log.info("[MAIL][LOGIN] Login notification call returned for {}", user.getEmail());
            } catch (Exception ex) {
                log.error("[MAIL][LOGIN] Login notification threw. email={}", user.getEmail(), ex);
            }

            log.info("User login successful");

            return new AuthResponse(token, "Login successful");

        } catch (AuthenticationException ex) {

            log.warn("Login failed | Invalid credentials");

            throw new InvalidCredentialsException("Invalid credentials");
        }
    }

    public ResponseEntity<UserResponse> getCurrentUser(Authentication authentication) {

        String email = authentication.getName();

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new InvalidCredentialsException("Invalid credentials"));

        UserResponse response = UserResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(user.getRole().toString())
                .createdAt(user.getCreatedAt())
                .build();

        return ResponseEntity.ok(response);
    }

}
