package com.expensetrack.ExpenseTrack.service.impl;

import com.expensetrack.ExpenseTrack.entity.User;
import com.expensetrack.ExpenseTrack.enums.Role;
import com.expensetrack.ExpenseTrack.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

/**
 * Unit tests for {@link CurrentUserServiceImpl}.
 * The security context is set directly because this service reads it
 * instead of taking an Authentication argument.
 */
@ExtendWith(MockitoExtension.class)
class CurrentUserServiceImplTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private CurrentUserServiceImpl currentUserService;

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void getCurrentUserId_rejectsMissingAuthentication() {
        SecurityContextHolder.clearContext();

        RuntimeException error = assertThrows(RuntimeException.class,
                () -> currentUserService.getCurrentUserId());

        assertEquals("User is not authenticated", error.getMessage());
    }

    @Test
    void getCurrentUserId_rejectsAnonymousUser() {
        SecurityContextHolder.getContext().setAuthentication(
                new AnonymousAuthenticationToken(
                        "key",
                        "anonymous",
                        AuthorityUtils.createAuthorityList("ROLE_ANONYMOUS")
                )
        );

        assertThrows(RuntimeException.class, () -> currentUserService.getCurrentUserId());
    }

    @Test
    void getCurrentUserId_returnsIdOfActiveUser() {
        org.springframework.security.core.Authentication authentication =
                org.mockito.Mockito.mock(org.springframework.security.core.Authentication.class);
        when(authentication.isAuthenticated()).thenReturn(true);
        when(authentication.getName()).thenReturn("user@mail.com");
        SecurityContextHolder.getContext().setAuthentication(authentication);

        User user = User.builder()
                .id(4L)
                .fullName("Urvish Patel")
                .email("user@mail.com")
                .password("hashed")
                .role(Role.USER)
                .createdAt(LocalDateTime.now())
                .build();
        when(userRepository.findByEmailIgnoreCaseAndIsDeletedFalse("user@mail.com"))
                .thenReturn(Optional.of(user));

        assertEquals(4L, currentUserService.getCurrentUserId());
    }

    @Test
    void getCurrentUserId_rejectsDeletedOrMissingUser() {
        org.springframework.security.core.Authentication authentication =
                org.mockito.Mockito.mock(org.springframework.security.core.Authentication.class);
        when(authentication.isAuthenticated()).thenReturn(true);
        when(authentication.getName()).thenReturn("gone@mail.com");
        SecurityContextHolder.getContext().setAuthentication(authentication);
        when(userRepository.findByEmailIgnoreCaseAndIsDeletedFalse("gone@mail.com"))
                .thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> currentUserService.getCurrentUserId());
    }
}
