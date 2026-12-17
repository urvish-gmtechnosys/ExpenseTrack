package com.expensetrack.ExpenseTrack.dto.response;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UserReportDTO {

    private Long id;
    private String fullName;
    private String email;
    private String role;
    private String createdAt;

}