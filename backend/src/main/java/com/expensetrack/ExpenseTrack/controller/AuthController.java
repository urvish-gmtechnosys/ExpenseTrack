
package com.expensetrack.ExpenseTrack.controller;

import com.expensetrack.ExpenseTrack.dto.request.*;
import com.expensetrack.ExpenseTrack.dto.response.*;

import com.expensetrack.ExpenseTrack.entity.User;
import com.expensetrack.ExpenseTrack.service.impl.AuthServiceImpl;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("${api.endpoints.base-path}${api.endpoints.auth}")
@RequiredArgsConstructor
public class AuthController {

    private final AuthServiceImpl authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {

        return new ResponseEntity<>(authService.register(request),HttpStatus.OK);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request ,
                                              HttpServletRequest httpRequest) {

        return new ResponseEntity<>(authService.login(request,httpRequest) , HttpStatus.OK) ;


    }

    // Get currently authenticated user
    @GetMapping("/me")
    public ResponseEntity<UserResponse> getCurrentUser( Authentication authentication) {

        return authService.getCurrentUser(authentication);

    }

}
