package com.sabkonaukri.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;

@Component
@Profile("prod")
public class ProductionConfigValidator implements ApplicationRunner {

    @Value("${jwt.secret:}")
    private String jwtSecret;

    @Value("${app.seed.enabled:false}")
    private boolean seedEnabled;

    @Value("${app.otp.expose-in-response:false}")
    private boolean exposeOtpInResponse;

    @Value("${app.otp.sms.provider:}")
    private String otpSmsProvider;

    @Value("${app.cors.allowed-origin-patterns:}")
    private String allowedOrigins;

    @Value("${spring.security.oauth2.client.registration.google.client-id:}")
    private String googleClientId;

    @Value("${spring.security.oauth2.client.registration.google.client-secret:}")
    private String googleClientSecret;

    @Value("${app.auth.google.enabled:false}")
    private boolean googleAuthEnabled;

    @Override
    public void run(ApplicationArguments args) {
        List<String> errors = new ArrayList<>();

        if (seedEnabled) {
            errors.add("APP_SEED_ENABLED must be false in production.");
        }

        if (exposeOtpInResponse) {
            errors.add("APP_OTP_EXPOSE_IN_RESPONSE must be false in production.");
        }

        if (isWeakSecret(jwtSecret)) {
            errors.add("JWT_SECRET is missing or weak. Use a strong secret with at least 32 characters.");
        }

        if (googleAuthEnabled && (isBlank(googleClientId)
                || isBlank(googleClientSecret)
                || "DISABLED_GOOGLE_CLIENT_ID".equals(googleClientId)
                || "DISABLED_GOOGLE_CLIENT_SECRET".equals(googleClientSecret))) {
            errors.add("Google OAuth is enabled but not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.");
        }

        String provider = normalizeProvider(otpSmsProvider);
        if ("CONSOLE".equals(provider)) {
            errors.add("APP_OTP_SMS_PROVIDER cannot be CONSOLE in production. Configure TWILIO.");
        }

        if (containsLocalhost(allowedOrigins)) {
            errors.add("CORS_ALLOWED_ORIGIN_PATTERNS must not include localhost in production.");
        }

        if (!errors.isEmpty()) {
            StringBuilder message = new StringBuilder("Production configuration validation failed:");
            for (String error : errors) {
                message.append(System.lineSeparator()).append(" - ").append(error);
            }
            throw new IllegalStateException(message.toString());
        }
    }

    private boolean containsLocalhost(String rawOrigins) {
        if (isBlank(rawOrigins)) {
            return true;
        }
        return Arrays.stream(rawOrigins.split(","))
                .map(value -> value.trim().toLowerCase(Locale.ROOT))
                .anyMatch(value -> value.contains("localhost") || value.contains("127.0.0.1"));
    }

    private boolean isWeakSecret(String secret) {
        if (isBlank(secret)) {
            return true;
        }
        String trimmed = secret.trim();
        if (trimmed.length() < 32) {
            return true;
        }
        return trimmed.contains("dev-only-change-me-please");
    }

    private String normalizeProvider(String provider) {
        if (provider == null || provider.isBlank()) {
            return "CONSOLE";
        }
        return provider.trim().toUpperCase(Locale.ROOT);
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
