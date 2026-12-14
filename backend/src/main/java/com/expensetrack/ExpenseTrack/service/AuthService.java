package com.expensetrack.ExpenseTrack.service;


import com.expensetrack.ExpenseTrack.dto.request.RegisterRequest;
import com.expensetrack.ExpenseTrack.dto.request.LoginRequest;
import com.expensetrack.ExpenseTrack.dto.response.UserResponse;

public interface AuthService {

    UserResponse register(RegisterRequest request);

    String login(LoginRequest request);
}
