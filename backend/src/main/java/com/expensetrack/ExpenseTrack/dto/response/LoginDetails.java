package com.expensetrack.ExpenseTrack.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class LoginDetails {
    private String loginTime;
    private String timeZone;
    private String ipAddress;
    private String browser;
    private String operatingSystem;
    private String deviceType;
    private String userAgent;
}

