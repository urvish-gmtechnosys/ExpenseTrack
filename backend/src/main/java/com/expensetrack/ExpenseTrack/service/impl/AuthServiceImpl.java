package com.expensetrack.ExpenseTrack.service.impl;

import com.expensetrack.ExpenseTrack.dto.request.*;
import com.expensetrack.ExpenseTrack.dto.response.*;
import com.expensetrack.ExpenseTrack.entity.*;
import com.expensetrack.ExpenseTrack.enums.Role;
import com.expensetrack.ExpenseTrack.exception.DuplicateResourceException;
import com.expensetrack.ExpenseTrack.exception.InvalidCredentialsException;
import com.expensetrack.ExpenseTrack.exception.ResourceNotFoundException;
import com.expensetrack.ExpenseTrack.repository.PasswordResetOtpRepository;
import com.expensetrack.ExpenseTrack.repository.UserRepository;
import com.expensetrack.ExpenseTrack.security.JwtService;
import com.expensetrack.ExpenseTrack.service.AuthService;

import com.expensetrack.ExpenseTrack.service.EmailService;
import com.expensetrack.ExpenseTrack.service.NotificationService;
import com.expensetrack.ExpenseTrack.util.LoginDetailsFactory;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UserDetails;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Base64;
import java.util.Optional;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final NotificationService notificationService;
    private final PasswordResetOtpRepository passwordResetOtpRepository;
    private final SecureRandom secureRandom = new SecureRandom();

    private static final int OTP_EXPIRY_SECONDS = 60;
    private static final int MAX_OTP_ATTEMPTS = 5;
    private static final int RESEND_COOLDOWN_SECONDS = 60;
    private static final int RESET_TOKEN_EXPIRY_MINUTES = 5;

    // Helper Methods
    private String generateOtp() {

        int number = secureRandom.nextInt(1_000_000);

        return String.format("%06d", number);
    }

    private String generateResetToken() {

        byte[] bytes = new byte[32];

        secureRandom.nextBytes(bytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);
    }

    private String hashToken(String token) {

        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8)
            );

            return Base64.getEncoder().encodeToString(hash);

        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 unavailable", ex);
        }
    }

    // Requesting OTPs
    public ForgotPasswordResponse forgotPassword(
            ForgotPasswordRequest request) {

        String email = request.getEmail()
                .trim()
                .toLowerCase();

        Optional<User> optionalUser =
                userRepository.findByEmailIgnoreCaseAndIsDeletedFalse(email);

        if (optionalUser.isEmpty()) {
            return new ForgotPasswordResponse(
                    "If the account exists, an OTP will be sent."
            );
        }

        LocalDateTime now = LocalDateTime.now(ZoneId.systemDefault());

        PasswordResetOtp resetOtp =
                passwordResetOtpRepository.findByEmailForUpdate(email)
                        .orElseGet(PasswordResetOtp::new);

        // Prevent frequent OTP requests
        if (resetOtp.getId() != null &&
                resetOtp.getLastSentAt() != null &&
                resetOtp.getLastSentAt().plusSeconds(
                        RESEND_COOLDOWN_SECONDS
                ).isAfter(now)) {

            return new ForgotPasswordResponse(
                    "Please wait before requesting another OTP."
            );
        }

        String otp = generateOtp();

        resetOtp.setEmail(email);
        resetOtp.setOtpHash(passwordEncoder.encode(otp));
        resetOtp.setExpiresAt(now.plusSeconds(OTP_EXPIRY_SECONDS));
        resetOtp.setLastSentAt(now);
        resetOtp.setAttempts(0);
        resetOtp.setVerified(false);
        resetOtp.setResetTokenHash(null);
        resetOtp.setResetTokenExpiresAt(null);
        resetOtp.setConsumed(false);

        passwordResetOtpRepository.save(resetOtp);

        notificationService.sendPasswordResetOtpAsync(email, otp);

        return new ForgotPasswordResponse(
                "If the account exists, an OTP will be sent."
        );
    }


    // Verify OTP
    public VerifyResetOtpResponse verifyResetOtp(
            VerifyResetOtpRequest request) {

        String email = request.getEmail()
                .trim()
                .toLowerCase();

        PasswordResetOtp resetOtp =
                passwordResetOtpRepository.findByEmailForUpdate(email)
                        .orElse(null);

        if (resetOtp == null ||
                resetOtp.isConsumed() ||
                resetOtp.isVerified()) {

            return new VerifyResetOtpResponse(
                    false, null, "Invalid or expired OTP."
            );
        }

        LocalDateTime now = LocalDateTime.now(ZoneId.systemDefault());

        if (!resetOtp.getExpiresAt().isAfter(now)) {

            return new VerifyResetOtpResponse(
                    false, null, "OTP has expired. Please request a new OTP."
            );
        }

        if (resetOtp.getAttempts() >= MAX_OTP_ATTEMPTS) {

            return new VerifyResetOtpResponse(
                    false, null, "Maximum OTP attempts exceeded."
            );
        }

        if (!passwordEncoder.matches(
                request.getOtp(),
                resetOtp.getOtpHash()
        )) {

            resetOtp.setAttempts(resetOtp.getAttempts() + 1);

            passwordResetOtpRepository.saveAndFlush(resetOtp);

            return new VerifyResetOtpResponse(
                    false,
                    null,
                    "Invalid OTP."
            );
        }

        String resetToken = generateResetToken();

        resetOtp.setVerified(true);
        resetOtp.setResetTokenHash(hashToken(resetToken));
        resetOtp.setResetTokenExpiresAt(
                now.plusMinutes(RESET_TOKEN_EXPIRY_MINUTES)
        );

        passwordResetOtpRepository.save(resetOtp);

        return new VerifyResetOtpResponse(
                true,
                resetToken,
                "OTP verified successfully."
        );
    }

    // Resend OTP
    public ForgotPasswordResponse resendResetOtp(
            ForgotPasswordRequest request) {

        return forgotPassword(request);
    }

    // Reset Password
    public ForgotPasswordResponse resetPassword(
            ResetPasswordRequest request) {

        String email = request.getEmail()
                .trim()
                .toLowerCase();

        PasswordResetOtp resetOtp =
                passwordResetOtpRepository.findByEmailForUpdate(email)
                        .orElseThrow(() ->
                                new InvalidCredentialsException(
                                        "Invalid or expired reset session"
                                )
                        );

        LocalDateTime now = LocalDateTime.now(ZoneId.systemDefault());

        if (!resetOtp.isVerified() ||
                resetOtp.isConsumed() ||
                resetOtp.getResetTokenHash() == null ||
                resetOtp.getResetTokenExpiresAt() == null ||
                !resetOtp.getResetTokenExpiresAt().isAfter(now) ||
                !MessageDigest.isEqual(
                        resetOtp.getResetTokenHash()
                                .getBytes(StandardCharsets.UTF_8),
                        hashToken(request.getResetToken())
                                .getBytes(StandardCharsets.UTF_8)
                )) {

            throw new InvalidCredentialsException(
                    "Invalid or expired reset session"
            );
        }

        User user = userRepository
                .findByEmailIgnoreCaseAndIsDeletedFalse(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found")
                );

        user.setPassword(
                passwordEncoder.encode(request.getNewPassword())
        );

        userRepository.save(user);

        // Invalidate the reset session
        resetOtp.setConsumed(true);
        resetOtp.setVerified(false);
        resetOtp.setResetTokenHash(null);
        resetOtp.setResetTokenExpiresAt(null);

        passwordResetOtpRepository.save(resetOtp);

        notificationService.sendPasswordChangedAsync(user);

        log.info("[AUTH][PASSWORD-RESET] Password reset successful for {}",
                email);

        return new ForgotPasswordResponse(
                "Password reset successful."
        );
    }


    @Override
    public AuthResponse register(RegisterRequest request) {

        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmailIgnoreCaseAndIsDeletedFalse(email)) {
            throw new DuplicateResourceException(
                    "Email is already registered"
            );
        }

        User user = new User();

        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.USER);
        user.setCreatedAt(LocalDateTime.now(ZoneId.systemDefault()));

        User savedUser = userRepository.save(user);
        log.info("[MAIL][REGISTER] User saved id={} email={}. Starting welcome email.",
                savedUser.getId(), savedUser.getEmail());

        notificationService.sendWelcomeEmailAsync(savedUser);

        UserDetails userDetails =
                org.springframework.security.core.userdetails.User
                        .withUsername(user.getEmail())
                        .password(user.getPassword())
                        .authorities("ROLE_USER")
                        .build();

        String token = jwtService.generateToken(userDetails);

        return new AuthResponse(token,"Registration Successful");
    }


    @Override
    public AuthResponse login(LoginRequest request ,
                              HttpServletRequest httpRequest) {

        try {
            Authentication authentication =
                    authenticationManager.authenticate(
                            new UsernamePasswordAuthenticationToken(
                                    request.getEmail().trim(),
                                    request.getPassword()
                            )
                    );

            UserDetails userDetails = (UserDetails) authentication.getPrincipal();

            String token = jwtService.generateToken(userDetails);

            User user = userRepository
                    .findByEmailIgnoreCaseAndIsDeletedFalse(request.getEmail().trim())
                    .orElseThrow(() ->
                            new ResourceNotFoundException("User not found")
                    );

            // Execute notification independently
            notificationService.sendLoginNotificationAsync(
                    user,
                    httpRequest
            );


            log.info("User login successful");

            return new AuthResponse(token, "Login successful");

        } catch (AuthenticationException ex) {

            log.warn("Login failed | Invalid credentials");

            throw new InvalidCredentialsException("Invalid credentials");
        }
    }

    public ResponseEntity<UserResponse> getCurrentUser(Authentication authentication) {

        String email = authentication.getName();

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new InvalidCredentialsException("Invalid credentials"));

        UserResponse response = UserResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(user.getRole().toString())
                .createdAt(user.getCreatedAt())
                .build();

        return ResponseEntity.ok(response);
    }

}
