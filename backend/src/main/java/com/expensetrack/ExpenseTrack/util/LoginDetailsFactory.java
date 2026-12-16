
package com.expensetrack.ExpenseTrack.util;

import com.expensetrack.ExpenseTrack.dto.response.LoginDetails;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Component;

import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

@Component
public class LoginDetailsFactory {

    public LoginDetails create(HttpServletRequest request) {

        String userAgent = request.getHeader("User-Agent");

        if (userAgent == null || userAgent.isBlank()) {
            userAgent = "Unknown";
        }

        String browser = getBrowser(userAgent);
        String os = getOperatingSystem(userAgent);
        String device = getDeviceType(userAgent);

        ZoneId zone = ZoneId.systemDefault();

        String loginTime = ZonedDateTime.now(zone)
                .format(DateTimeFormatter.ofPattern(
                        "dd MMM yyyy, hh:mm:ss a z",
                        Locale.ENGLISH
                ));

        return new LoginDetails(
                loginTime,
                zone.getId(),
                request.getRemoteAddr(),
                browser,
                os,
                device,
                userAgent
        );
    }

    private String getBrowser(String ua) {

        if (ua.contains("Edg/")) {
            return "Microsoft Edge " + getVersion(ua, "Edg/");
        }

        if (ua.contains("OPR/")) {
            return "Opera " + getVersion(ua, "OPR/");
        }

        if (ua.contains("Firefox/")) {
            return "Mozilla Firefox " + getVersion(ua, "Firefox/");
        }

        if (ua.contains("Chrome/")) {
            return "Google Chrome " + getVersion(ua, "Chrome/");
        }

        if (ua.contains("Safari/")) {
            return "Apple Safari " + getVersion(ua, "Version/");
        }

        return "Unknown browser";
    }

    private String getOperatingSystem(String ua) {

        if (ua.contains("Windows NT 10.0")) return "Windows 10/11";
        if (ua.contains("Windows")) return "Windows";
        if (ua.contains("Android")) return "Android";
        if (ua.contains("iPhone") || ua.contains("iPad")) return "iOS";
        if (ua.contains("Mac OS X")) return "macOS";
        if (ua.contains("Linux")) return "Linux";

        return "Unknown operating system";
    }

    private String getDeviceType(String ua) {

        String lower = ua.toLowerCase(Locale.ROOT);

        if (lower.contains("ipad") || lower.contains("tablet")) {
            return "Tablet";
        }

        if (lower.contains("mobile")
                || lower.contains("iphone")
                || lower.contains("android")) {
            return "Mobile";
        }

        return "Desktop";
    }

    private String getVersion(String ua, String marker) {

        int start = ua.indexOf(marker);

        if (start == -1) return "Unknown";

        start += marker.length();

        int end = ua.indexOf(" ", start);

        if (end == -1) {
            end = ua.length();
        }

        return ua.substring(start, end);
    }
}
