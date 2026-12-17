package com.expensetrack.ExpenseTrack.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class MailStartupDiagnostics {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.host:}")
    private String host;

    @Value("${spring.mail.port:0}")
    private int port;

    @Value("${spring.mail.username:}")
    private String username;

    @Value("${app.mail.from:}")
    private String fromEmail;

    public MailStartupDiagnostics(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void logMailConfiguration() {
        log.info("[MAIL][STARTUP] JavaMailSender bean: {}", mailSender.getClass().getName());
        log.info("[MAIL][STARTUP] Config host={} port={} username={} from={}",
                blankToMissing(host),
                port,
                blankToMissing(username),
                blankToMissing(fromEmail));

        if (mailSender instanceof JavaMailSenderImpl impl) {
            log.info("[MAIL][STARTUP] SenderImpl host={} port={} protocol={} usernamePresent={} passwordPresent={}",
                    impl.getHost(),
                    impl.getPort(),
                    impl.getProtocol(),
                    hasText(impl.getUsername()),
                    hasText(impl.getPassword()));
            log.info("[MAIL][STARTUP] JavaMail properties={}", impl.getJavaMailProperties());

            if (!hasText(impl.getHost()) || impl.getPort() <= 0) {
                log.error("[MAIL][STARTUP] SMTP host/port missing. Emails will not send.");
            }
            if (!hasText(impl.getUsername()) || !hasText(impl.getPassword())) {
                log.error("[MAIL][STARTUP] SMTP username/password missing. Gmail will reject send.");
            }
        }

        if (!hasText(fromEmail)) {
            log.error("[MAIL][STARTUP] app.mail.from is empty. From header cannot be set.");
        }
    }

    private static boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    private static String blankToMissing(String value) {
        return hasText(value) ? value : "<missing>";
    }
}
