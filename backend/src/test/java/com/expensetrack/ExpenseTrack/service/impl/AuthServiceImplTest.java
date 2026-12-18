package com.expensetrack.ExpenseTrack.service.impl;

import com.expensetrack.ExpenseTrack.dto.request.LoginRequest;
import com.expensetrack.ExpenseTrack.dto.request.RegisterRequest;
import com.expensetrack.ExpenseTrack.dto.response.AuthResponse;
import com.expensetrack.ExpenseTrack.dto.response.UserResponse;
import com.expensetrack.ExpenseTrack.entity.User;
import com.expensetrack.ExpenseTrack.enums.Role;
import com.expensetrack.ExpenseTrack.exception.DuplicateResourceException;
import com.expensetrack.ExpenseTrack.exception.InvalidCredentialsException;
import com.expensetrack.ExpenseTrack.exception.ResourceNotFoundException;
import com.expensetrack.ExpenseTrack.repository.UserRepository;
import com.expensetrack.ExpenseTrack.security.JwtService;
import com.expensetrack.ExpenseTrack.service.NotificationService;
import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Unit tests for {@link AuthServiceImpl}.
 * Repositories and Spring Security beans are mocked so these tests
 * only check registration, login, and current-user rules.
 */
@ExtendWith(MockitoExtension.class)
class AuthServiceImplTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private AuthenticationManager authenticationManager;
    @Mock
    private JwtService jwtService;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private NotificationService notificationService;

    @InjectMocks
    private AuthServiceImpl authService;

    @Test
    void register_rejectsDuplicateEmail() {
        // An active user already owns this address, so nothing is saved.
        RegisterRequest request = new RegisterRequest("Urvish Patel", " User@Mail.com ", "password1");
        when(userRepository.existsByEmailIgnoreCaseAndIsDeletedFalse("user@mail.com")).thenReturn(true);

        assertThrows(DuplicateResourceException.class, () -> authService.register(request));

        verify(userRepository, never()).save(any());
        verify(notificationService, never()).sendWelcomeEmailAsync(any());
    }

    @Test
    void register_savesUserAndReturnsToken() {
        // Happy path: normalize email, hash password, welcome email, JWT.
        RegisterRequest request = new RegisterRequest("Urvish Patel", " User@Mail.com ", "password1");
        when(userRepository.existsByEmailIgnoreCaseAndIsDeletedFalse("user@mail.com")).thenReturn(false);
        when(passwordEncoder.encode("password1")).thenReturn("hashed");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User saved = invocation.getArgument(0);
            saved.setId(7L);
            return saved;
        });
        when(jwtService.generateToken(any(UserDetails.class))).thenReturn("jwt-token");

        AuthResponse response = authService.register(request);

        ArgumentCaptor<User> savedUser = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(savedUser.capture());
        assertEquals("user@mail.com", savedUser.getValue().getEmail());
        assertEquals("hashed", savedUser.getValue().getPassword());
        assertEquals(Role.USER, savedUser.getValue().getRole());
        verify(notificationService).sendWelcomeEmailAsync(savedUser.getValue());
        assertEquals("jwt-token", response.getToken());
        assertEquals("Registration Successful", response.getMessage());
    }

    @Test
    void login_rejectsBadCredentials() {
        // AuthenticationManager failure must become InvalidCredentialsException.
        LoginRequest request = new LoginRequest("user@mail.com", "wrong");
        when(authenticationManager.authenticate(any()))
                .thenThrow(new BadCredentialsException("bad"));

        assertThrows(InvalidCredentialsException.class,
                () -> authService.login(request, org.mockito.Mockito.mock(HttpServletRequest.class)));

        verify(notificationService, never()).sendLoginNotificationAsync(any(), any());
    }

    @Test
    void login_returnsTokenAndSendsNotification() {
        LoginRequest request = new LoginRequest("user@mail.com", "password1");
        HttpServletRequest httpRequest = org.mockito.Mockito.mock(HttpServletRequest.class);
        UserDetails principal = org.springframework.security.core.userdetails.User
                .withUsername("user@mail.com")
                .password("hashed")
                .roles("USER")
                .build();
        Authentication authentication = org.mockito.Mockito.mock(Authentication.class);
        User user = User.builder()
                .id(7L)
                .fullName("Urvish Patel")
                .email("user@mail.com")
                .password("hashed")
                .role(Role.USER)
                .createdAt(LocalDateTime.now())
                .build();

        when(authenticationManager.authenticate(any())).thenReturn(authentication);
        when(authentication.getPrincipal()).thenReturn(principal);
        when(jwtService.generateToken(principal)).thenReturn("jwt-token");
        when(userRepository.findByEmailIgnoreCaseAndIsDeletedFalse("user@mail.com"))
                .thenReturn(Optional.of(user));

        AuthResponse response = authService.login(request, httpRequest);

        assertEquals("jwt-token", response.getToken());
        assertEquals("Login successful", response.getMessage());
        verify(notificationService).sendLoginNotificationAsync(user, httpRequest);
    }

    @Test
    void login_failsWhenAuthenticatedUserIsMissing() {
        // Auth succeeded, but the active user row is gone.
        LoginRequest request = new LoginRequest("user@mail.com", "password1");
        UserDetails principal = org.springframework.security.core.userdetails.User
                .withUsername("user@mail.com")
                .password("hashed")
                .roles("USER")
                .build();
        Authentication authentication = org.mockito.Mockito.mock(Authentication.class);

        when(authenticationManager.authenticate(any())).thenReturn(authentication);
        when(authentication.getPrincipal()).thenReturn(principal);
        when(jwtService.generateToken(principal)).thenReturn("jwt-token");
        when(userRepository.findByEmailIgnoreCaseAndIsDeletedFalse("user@mail.com"))
                .thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> authService.login(request, org.mockito.Mockito.mock(HttpServletRequest.class)));
    }

    @Test
    void getCurrentUser_returnsProfile() {
        Authentication authentication = org.mockito.Mockito.mock(Authentication.class);
        User user = User.builder()
                .id(7L)
                .fullName("Urvish Patel")
                .email("user@mail.com")
                .password("hashed")
                .role(Role.USER)
                .createdAt(LocalDateTime.of(2026, 12, 18, 10, 0))
                .build();
        when(authentication.getName()).thenReturn("user@mail.com");
        when(userRepository.findByEmailIgnoreCase("user@mail.com")).thenReturn(Optional.of(user));

        ResponseEntity<UserResponse> response = authService.getCurrentUser(authentication);

        assertEquals(200, response.getStatusCode().value());
        assertEquals(7L, response.getBody().getId());
        assertEquals("USER", response.getBody().getRole());
    }

    @Test
    void getCurrentUser_rejectsUnknownEmail() {
        Authentication authentication = org.mockito.Mockito.mock(Authentication.class);
        when(authentication.getName()).thenReturn("missing@mail.com");
        when(userRepository.findByEmailIgnoreCase("missing@mail.com")).thenReturn(Optional.empty());

        assertThrows(InvalidCredentialsException.class, () -> authService.getCurrentUser(authentication));
    }
}
