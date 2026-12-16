package com.expensetrack.ExpenseTrack.service;

import com.expensetrack.ExpenseTrack.dto.response.UserResponse;
import java.util.List;

public interface UserService {

    List<UserResponse> getAllUsers();
}