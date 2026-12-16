package com.expensetrack.ExpenseTrack.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateUserRequest {

    @NotBlank(message = "Full name is required")
    private String fullName;

    @NotNull(message = "Role is required")
    @Pattern(
            regexp = "USER|ADMIN",
            message = "Role must be USER or ADMIN"
    )
    private String role;
}