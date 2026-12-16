package com.expensetrack.ExpenseTrack.service;

import com.expensetrack.ExpenseTrack.dto.response.LoginDetails;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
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

    public void sendWelcomeEmail(String toEmail, String fullName) {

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

        sendEmail(toEmail, subject, html);

        log.info("Welcome email requested");
    }


    public void sendLoginNotification(
            String toEmail,
            String fullName,
            LoginDetails details
    ) {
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

        sendEmail(toEmail, subject, html);

        log.info("Login notification requested");
    }


    private void sendEmail(String to, String subject, String html) {

        log.info("Attempting to send email | Recipient: {}", to);

        try {
            MimeMessage message = mailSender.createMimeMessage();

            MimeMessageHelper helper =
                    new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail, appName);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(html, true);

            mailSender.send(message);

            log.info("Email sent successfully | Recipient: {}", to);

        } catch (Exception ex) {

            log.error(
                    "Email sending failed | Exception: {} | Message: {}",
                    ex.getClass().getSimpleName(),
                    ex.getMessage()
            );
        }
    }


    private String escapeHtml(String value) {
        if (value == null) return "";

        return value
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");
    }
}
