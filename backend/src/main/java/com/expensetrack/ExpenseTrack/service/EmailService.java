package com.expensetrack.ExpenseTrack.service;

import com.expensetrack.ExpenseTrack.dto.response.LoginDetails;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailAuthenticationException;
import org.springframework.mail.MailException;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.mail.from}")
    private String fromEmail;

    @Value("${app.name}")
    private String appName;

    @Value("${spring.mail.username}")
    private String senderEmail;

    public void sendWelcomeEmail(String toEmail, String fullName) {
        log.info("[MAIL][WELCOME][START] to={} fullNamePresent={}",
                toEmail, fullName != null && !fullName.isBlank());

        try {
            log.info("[MAIL][WELCOME][STAGE] BUILD_TEMPLATE");
            String subject = "Welcome to " + appName + "!";

            String html = """
            <div style="font-family: Arial, sans-serif; max-width: 600px;
                        margin: auto; padding: 30px; color: #333;">

                <h2 style="color: #2563eb;">Welcome to ExpenseTrack!</h2>

                <p>Hello <b>%s</b>,</p>

                <p>
                    Thank you for joining ExpenseTrack.
                    Your account has been successfully created.
                </p>

                <p>
                    You can now organize your expenses, manage categories,
                    and understand your spending more effectively.
                </p>

                <p>We're glad to have you onboard!</p>

                <p style="margin-top: 30px;">
                    Regards,<br>
                    <b>ExpenseTrack Team</b>
                </p>

                <hr style="border: 0; border-top: 1px solid #ddd;">

                <small style="color: #888;">
                    This is an automated email. Please do not reply.
                </small>
            </div>
            """.formatted(escapeHtml(fullName));

            sendEmail("WELCOME", toEmail, subject, html);
            log.info("[MAIL][WELCOME][DONE] to={}", toEmail);
        } catch (Exception ex) {
            log.error("[MAIL][WELCOME][FAILED] to={} cause={}",
                    toEmail, describeFailure(ex), ex);
        }
    }

    public void sendLoginNotification(
            String toEmail,
            String fullName,
            LoginDetails details
    ) {
        log.info("[MAIL][LOGIN][START] to={} fullNamePresent={} detailsPresent={}",
                toEmail,
                fullName != null && !fullName.isBlank(),
                details != null);

        try {
            if (details == null) {
                throw new IllegalArgumentException("LoginDetails is null; cannot build login email");
            }

            log.info("[MAIL][LOGIN][STAGE] BUILD_TEMPLATE time={} tz={} ip={} device={} browser={} os={}",
                    details.getLoginTime(),
                    details.getTimeZone(),
                    details.getIpAddress(),
                    details.getDeviceType(),
                    details.getBrowser(),
                    details.getOperatingSystem());

            String subject = "Successful login to your ExpenseTrack account";

            String html = """
        <!DOCTYPE html>
        <html>
        <body style="margin:0; padding:0; background:#f3f4f6;
                     font-family:Arial,sans-serif; color:#1f2937;">

          <div style="max-width:620px; margin:30px auto; background:#ffffff;
                      border-radius:12px; overflow:hidden;">

            <div style="background:#1d4ed8; padding:28px 32px; color:#ffffff;">
              <h1 style="margin:0; font-size:24px;">ExpenseTrack</h1>
              <p style="margin:8px 0 0; font-size:14px;">
                Account security notification
              </p>
            </div>

            <div style="padding:30px 32px;">

              <div style="background:#ecfdf5; border:1px solid #a7f3d0;
                          border-radius:8px; padding:14px 16px;">
                <strong style="color:#047857;">
                  ✓ Successful login
                </strong>
                <p style="margin:6px 0 0; font-size:13px; color:#065f46;">
                  Your ExpenseTrack account was accessed successfully.
                </p>
              </div>

              <h2 style="font-size:20px; margin:26px 0 8px;">
                Hello %s,
              </h2>

              <p style="font-size:14px; line-height:1.6; color:#4b5563;">
                A successful login to your account was detected.
                Here are the details of this activity:
              </p>

              <h3 style="font-size:15px; margin:24px 0 12px;">
                Login information
              </h3>

              <table style="width:100%%; border-collapse:collapse;
                            font-size:14px;">
                <tr>
                  <td style="padding:12px; background:#f9fafb;">Account email</td>
                  <td style="padding:12px;">%s</td>
                </tr>
                <tr>
                  <td style="padding:12px; background:#f9fafb;">Login status</td>
                  <td style="padding:12px; color:#047857;">
                    Successful
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px; background:#f9fafb;">Date and time</td>
                  <td style="padding:12px;">%s</td>
                </tr>
                <tr>
                  <td style="padding:12px; background:#f9fafb;">Time zone</td>
                  <td style="padding:12px;">%s</td>
                </tr>
                <tr>
                  <td style="padding:12px; background:#f9fafb;">IP address</td>
                  <td style="padding:12px;">%s</td>
                </tr>
                <tr>
                  <td style="padding:12px; background:#f9fafb;">Device type</td>
                  <td style="padding:12px;">%s</td>
                </tr>
                <tr>
                  <td style="padding:12px; background:#f9fafb;">Browser</td>
                  <td style="padding:12px;">%s</td>
                </tr>
                <tr>
                  <td style="padding:12px; background:#f9fafb;">Operating system</td>
                  <td style="padding:12px;">%s</td>
                </tr>
              </table>

              <h3 style="font-size:15px; margin:24px 0 10px;">
                Technical information
              </h3>

              <div style="padding:14px; background:#f9fafb;
                          border-radius:8px; font-size:12px;
                          line-height:1.6; word-break:break-word;">
                <strong>User-Agent:</strong><br>
                %s
              </div>

              <div style="margin-top:24px; padding:16px;
                          background:#fff7ed; border:1px solid #fed7aa;
                          border-radius:8px;">
                <strong style="color:#9a3412;">
                  Wasn't you?
                </strong>
                <p style="margin:8px 0 0; font-size:13px;
                          line-height:1.6; color:#9a3412;">
                  If you don't recognize this activity, secure your account
                  by changing your password and contact the support team.
                </p>
              </div>

              <p style="font-size:14px; margin-top:28px;">
                Regards,<br>
                <strong>ExpenseTrack Security Team</strong>
              </p>
            </div>

            <div style="padding:18px 32px; background:#f9fafb;
                        color:#6b7280; font-size:11px; line-height:1.6;">
              This is an automated security notification sent after a
              successful login. Please do not reply to this email.
            </div>

          </div>
        </body>
        </html>
        """.formatted(
                    escapeHtml(fullName),
                    escapeHtml(toEmail),
                    escapeHtml(details.getLoginTime()),
                    escapeHtml(details.getTimeZone()),
                    escapeHtml(details.getIpAddress()),
                    escapeHtml(details.getDeviceType()),
                    escapeHtml(details.getBrowser()),
                    escapeHtml(details.getOperatingSystem()),
                    escapeHtml(details.getUserAgent())
            );

            sendEmail("LOGIN", toEmail, subject, html);
            log.info("[MAIL][LOGIN][DONE] to={}", toEmail);
        } catch (Exception ex) {
            log.error("[MAIL][LOGIN][FAILED] to={} cause={}",
                    toEmail, describeFailure(ex), ex);
        }
    }

    private void sendEmail(String kind, String to, String subject, String html) {
        long started = System.nanoTime();

        log.info("[MAIL][{}][STAGE] VALIDATE to={} from={} appName={} subject={}",
                kind, to, fromEmail, appName, subject);

        if (to == null || to.isBlank()) {
            log.error("[MAIL][{}][FAILED] Recipient email is blank", kind);
            return;
        }
        if (fromEmail == null || fromEmail.isBlank()) {
            log.error("[MAIL][{}][FAILED] app.mail.from is blank", kind);
            return;
        }
        if (html == null || html.isBlank()) {
            log.error("[MAIL][{}][FAILED] HTML body is blank", kind);
            return;
        }
        if (mailSender == null) {
            log.error("[MAIL][{}][FAILED] JavaMailSender bean is null", kind);
            return;
        }

        try {
            log.info("[MAIL][{}][STAGE] CREATE_MIME", kind);
            MimeMessage message = mailSender.createMimeMessage();

            log.info("[MAIL][{}][STAGE] SET_HEADERS", kind);
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, appName);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(html, true);

            log.info("[MAIL][{}][STAGE] SMTP_SEND host-from={} to={}", kind, fromEmail, to);
            mailSender.send(message);

            long elapsedMs = (System.nanoTime() - started) / 1_000_000;
            log.info("[MAIL][{}][STAGE] SMTP_OK elapsedMs={}", kind, elapsedMs);
        } catch (MailAuthenticationException ex) {
            log.error("[MAIL][{}][FAILED] SMTP authentication rejected. Check Gmail app password. cause={}",
                    kind, describeFailure(ex), ex);
        } catch (MailSendException ex) {
            log.error("[MAIL][{}][FAILED] SMTP send failed (TLS/network/recipient). cause={}",
                    kind, describeFailure(ex), ex);
        } catch (Exception ex) {
            log.error("[MAIL][{}][FAILED] Unexpected error during send. cause={}",
                    kind, describeFailure(ex), ex);
        }
    }

    private static String describeFailure(Throwable ex) {
        StringBuilder chain = new StringBuilder();
        Throwable current = ex;
        int depth = 0;
        while (current != null && depth < 8) {
            if (depth > 0) {
                chain.append(" <- ");
            }
            chain.append(current.getClass().getSimpleName())
                    .append(": ")
                    .append(current.getMessage());
            current = current.getCause();
            depth++;
        }
        return chain.toString();
    }

    private String escapeHtml(String value) {
        if (value == null) {
            return "";
        }

        return value
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");
    }

    public void sendPasswordChangedEmail(
            String email,
            String fullName
    ) {

        // Use your existing email template / JavaMailSender.

        String subject = "Your ExpenseTrack password has been changed";

        String body = """
            Hello %s,

            Your ExpenseTrack account password has been
            successfully changed.

            If you did not make this change, please contact
            our support team immediately.

            Regards,
            ExpenseTrack Team
            """.formatted(fullName);

            sendEmail("Password Changed",email, subject, body);
    }

    public void sendPasswordResetOtp(String email, String otp) {

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper =
                    new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(senderEmail);
            helper.setTo(email);
            helper.setSubject("Password Reset OTP - ExpenseTrack");

            String emailBody = """
                    <!DOCTYPE html>
                    <html>
                    <body style="font-family: Arial, sans-serif; color: #333;">
                        <div style="max-width: 550px; margin: auto; padding: 25px;
                                    border: 1px solid #e5e7eb; border-radius: 10px;">

                            <h2 style="color: #2563eb;">ExpenseTrack</h2>

                            <h3>Password Reset Request</h3>

                            <p>Hello,</p>

                            <p>
                                We received a request to reset your ExpenseTrack
                                account password.
                            </p>

                            <p>Your One-Time Password (OTP) is:</p>

                            <div style="background: #f3f4f6; padding: 18px;
                                        text-align: center; border-radius: 8px;
                                        font-size: 28px; font-weight: bold;
                                        letter-spacing: 8px; color: #2563eb;">
                                %s
                            </div>

                            <p>
                                This OTP is valid for <strong>60 seconds</strong>.
                            </p>

                            <p>
                                Do not share this OTP with anyone.
                                ExpenseTrack support will never ask you for it.
                            </p>

                            <p>
                                If you did not request a password reset,
                                you can safely ignore this email.
                            </p>

                            <p>Regards,<br><strong>ExpenseTrack Team</strong></p>
                        </div>
                    </body>
                    </html>
                    """.formatted(otp);

            helper.setText(emailBody, true);

            mailSender.send(message);

            log.info("Password reset OTP email sent successfully to {}", email);

        } catch (MessagingException | MailException ex) {
            log.error("Failed to send password reset OTP email to {}", email, ex);
            throw new RuntimeException("Unable to send password reset OTP email.");
        }
    }
}
