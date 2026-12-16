package com.expensetrack.ExpenseTrack.service;


import com.expensetrack.ExpenseTrack.dto.request.RegisterRequest;
import com.expensetrack.ExpenseTrack.dto.request.LoginRequest;
import com.expensetrack.ExpenseTrack.dto.response.AuthResponse;
import com.expensetrack.ExpenseTrack.dto.response.UserResponse;
import jakarta.servlet.http.HttpServletRequest;

public interface AuthService {

    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request ,
                       HttpServletRequest httpRequest);
}
