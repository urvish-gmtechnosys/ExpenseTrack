package com.expensetrack.ExpenseTrack.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class VerifyResetOtpResponse {

    private boolean verified;
    private String resetToken;
    private String message;
}
