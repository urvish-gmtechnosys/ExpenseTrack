package com.expensetrack.ExpenseTrack.service.impl;

import com.expensetrack.ExpenseTrack.dto.request.UpdateUserRequest;
import com.expensetrack.ExpenseTrack.dto.response.UserResponse;
import com.expensetrack.ExpenseTrack.dto.response.UserStatResponse;
import com.expensetrack.ExpenseTrack.entity.User;
import com.expensetrack.ExpenseTrack.enums.Role;
import com.expensetrack.ExpenseTrack.exception.ResourceNotFoundException;
import com.expensetrack.ExpenseTrack.mapper.UserMapper;
import com.expensetrack.ExpenseTrack.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Unit tests for {@link UserServiceImpl}.
 * Covers admin listing, statistics, and the guards that stop an admin
 * from changing or deleting their own account.
 */
@ExtendWith(MockitoExtension.class)
class UserServiceImplTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private UserMapper userMapper;

    @InjectMocks
    private UserServiceImpl userService;

    @Test
    void getAllUsers_blankEmailIsSearchedAsNull() {

        PageRequest pageable = PageRequest.of(0, 10);

        User user = sampleUser(2L, Role.USER);

        UserResponse mapped = UserResponse.builder().id(2L).email("user@mail.com").role("USER").build();
        when(userRepository.searchActiveUsers(isNull(), eq(Role.USER), eq(pageable)))
                .thenReturn(new PageImpl<>(List.of(user)));
        when(userMapper.toResponse(user)).thenReturn(mapped);

        Page<UserResponse> page = userService.getAllUsers("   ", Role.USER, pageable);

        assertEquals(1, page.getTotalElements());
        assertEquals(2L, page.getContent().get(0).getId());
    }

    @Test
    void getUserStatistics_returnsRepositoryResult() {
        UserStatResponse stats = new UserStatResponse(10L, 2L, 8L);
        when(userRepository.getUserStatistics()).thenReturn(stats);

        assertEquals(stats, userService.getUserStatistics());
    }

    @Test
    void getUserStatistics_wrapsMissingResult() {
        when(userRepository.getUserStatistics()).thenReturn(null);

        RuntimeException error = assertThrows(RuntimeException.class, () -> userService.getUserStatistics());

        assertEquals("Failed to fetch user statistics", error.getMessage());
    }

    @Test
    void updateUser_blocksSelfUpdate() {
        UpdateUserRequest request = new UpdateUserRequest();
        request.setFullName("New Name");
        request.setRole("ADMIN");

        assertThrows(IllegalArgumentException.class, () -> userService.updateUser(1L, 1L, request));

        verify(userRepository, never()).save(any());
    }

    @Test
    void updateUser_savesNameAndRole() {
        UpdateUserRequest request = new UpdateUserRequest();
        request.setFullName("  New Name  ");
        request.setRole("ADMIN");
        User user = sampleUser(2L, Role.USER);
        UserResponse mapped = UserResponse.builder().id(2L).fullName("New Name").role("ADMIN").build();
        when(userRepository.findByIdAndIsDeletedFalse(2L)).thenReturn(Optional.of(user));
        when(userRepository.save(user)).thenReturn(user);
        when(userMapper.toResponse(user)).thenReturn(mapped);

        UserResponse response = userService.updateUser(1L, 2L, request);

        assertEquals("New Name", user.getFullName());
        assertEquals(Role.ADMIN, user.getRole());
        assertEquals("ADMIN", response.getRole());
    }

    @Test
    void deleteUser_softDeletesAnotherAccount() {
        User user = sampleUser(2L, Role.USER);
        when(userRepository.findByIdAndIsDeletedFalse(2L)).thenReturn(Optional.of(user));

        userService.deleteUser(1L, 2L);

        assertTrue(user.isDeleted());
        verify(userRepository).save(user);
    }

    @Test
    void deleteUser_blocksSelfDeleteAndMissingUser() {
        assertThrows(IllegalArgumentException.class, () -> userService.deleteUser(1L, 1L));

        when(userRepository.findByIdAndIsDeletedFalse(9L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> userService.deleteUser(1L, 9L));
    }

    private User sampleUser(Long id, Role role) {
        return User.builder()
                .id(id)
                .fullName("Urvish Patel")
                .email("user@mail.com")
                .password("hashed")
                .role(role)
                .createdAt(LocalDateTime.now())
                .build();
    }
}
