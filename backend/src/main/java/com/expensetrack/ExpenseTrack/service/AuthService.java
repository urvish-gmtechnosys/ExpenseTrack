package com.expensetrack.ExpenseTrack.service;


import com.expensetrack.ExpenseTrack.dto.request.*;
import com.expensetrack.ExpenseTrack.dto.response.AuthResponse;
import com.expensetrack.ExpenseTrack.dto.response.ForgotPasswordResponse;
import com.expensetrack.ExpenseTrack.dto.response.VerifyResetOtpResponse;
import jakarta.servlet.http.HttpServletRequest;

public interface AuthService {

    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request ,
                       HttpServletRequest httpRequest);
    ForgotPasswordResponse forgotPassword(
            ForgotPasswordRequest request
    );

    VerifyResetOtpResponse verifyResetOtp(
            VerifyResetOtpRequest request
    );

    ForgotPasswordResponse resendResetOtp(
            ForgotPasswordRequest request
    );

    ForgotPasswordResponse resetPassword(
            ResetPasswordRequest request
    );
}
