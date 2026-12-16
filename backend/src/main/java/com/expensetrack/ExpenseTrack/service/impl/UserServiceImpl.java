package com.expensetrack.ExpenseTrack.service.impl;

import com.expensetrack.ExpenseTrack.dto.response.UserResponse;
import com.expensetrack.ExpenseTrack.entity.User;
import com.expensetrack.ExpenseTrack.mapper.UserMapper;
import com.expensetrack.ExpenseTrack.repository.UserRepository;
import com.expensetrack.ExpenseTrack.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

import static org.antlr.v4.runtime.tree.xpath.XPath.findAll;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    @Override
    public List<UserResponse> getAllUsers() {
        List<User> allUsers = userRepository.findAll();

        return userRepository.findAll()
                .stream()
                .map(userMapper::toResponse)
                .toList();

    }

}
