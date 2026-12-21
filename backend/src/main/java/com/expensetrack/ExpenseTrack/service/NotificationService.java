package com.expensetrack.ExpenseTrack.service;


import com.expensetrack.ExpenseTrack.dto.response.LoginDetails;
import com.expensetrack.ExpenseTrack.entity.User;
import com.expensetrack.ExpenseTrack.util.LoginDetailsFactory;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {


    private final EmailService emailService;
    private final LoginDetailsFactory loginDetailsFactory;

    @Async
    public void sendLoginNotificationAsync(
            User user,
            HttpServletRequest httpRequest) {

        try {
            LoginDetails details = loginDetailsFactory.create(httpRequest);

            emailService.sendLoginNotification(
                    user.getEmail(),
                    user.getFullName(),
                    details
            );

            log.info("[MAIL][LOGIN] Notification sent for {}",
                    user.getEmail());

        } catch (Exception ex) {
            log.error("[MAIL][LOGIN] Notification failed for {}",
                    user.getEmail(), ex);
        }
    }

    @Async
    public void sendWelcomeEmailAsync(User user) {

        try {
            emailService.sendWelcomeEmail(
                    user.getEmail(),
                    user.getFullName()
            );

            log.info("[MAIL][REGISTER] Welcome email sent for {}",
                    user.getEmail());

        } catch (Exception ex) {
            log.error("[MAIL][REGISTER] Welcome email failed for {}",
                    user.getEmail(), ex);
        }
    }

    @Async
    public void sendPasswordResetOtpAsync(
            String email,
            String otp
    ) {
        try {
            emailService.sendPasswordResetOtp(email, otp);

            log.info("[MAIL][PASSWORD-RESET] OTP email sent to {}", email);

        } catch (Exception ex) {
            log.error(
                    "[MAIL][PASSWORD-RESET] Failed to send OTP email to {}",
                    email,
                    ex
            );
        }
    }

    @Async
    public void sendPasswordChangedAsync(User user) {

        try {

            emailService.sendPasswordChangedEmail(
                    user.getEmail(),
                    user.getFullName()
            );

            log.info(
                    "[MAIL][PASSWORD-RESET] Confirmation email sent to {}",
                    user.getEmail()
            );

        } catch (Exception ex) {

            log.error(
                    "[MAIL][PASSWORD-RESET] Confirmation email failed for {}",
                    user.getEmail(),
                    ex
            );
        }
    }
}