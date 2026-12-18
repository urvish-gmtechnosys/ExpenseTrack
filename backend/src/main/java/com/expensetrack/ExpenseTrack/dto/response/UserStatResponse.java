package com.expensetrack.ExpenseTrack.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class UserStatResponse {

    private Long totalUsers;
    private Long activeAdmins;
    private Long normalUsers;
}