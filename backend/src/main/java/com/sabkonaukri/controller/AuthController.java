package com.sabkonaukri.controller;

import com.sabkonaukri.domain.enums.Role;
import com.sabkonaukri.dto.request.AuthenticationRequest;
import com.sabkonaukri.dto.request.RegisterRequest;
import com.sabkonaukri.dto.response.AuthenticationResponse;
import com.sabkonaukri.service.AuthService;
import com.sabkonaukri.service.OtpService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final OtpService otpService;

    @Value("${app.otp.expose-in-response:true}")
    private boolean exposeOtpInResponse;

    @Value("${spring.security.oauth2.client.registration.google.client-id:}")
    private String googleClientId;

    @Value("${spring.security.oauth2.client.registration.google.client-secret:}")
    private String googleClientSecret;

    public AuthController(AuthService authService, OtpService otpService) {
        this.authService = authService;
        this.otpService = otpService;
    }

    @GetMapping("/oauth-config")
    public ResponseEntity<Map<String, Boolean>> oauthConfig() {
        boolean googleEnabled = isConfigured(googleClientId) && isConfigured(googleClientSecret)
                && !"YOUR_GOOGLE_CLIENT_ID".equals(googleClientId)
                && !"YOUR_GOOGLE_CLIENT_SECRET".equals(googleClientSecret)
                && !"DISABLED_GOOGLE_CLIENT_ID".equals(googleClientId)
                && !"DISABLED_GOOGLE_CLIENT_SECRET".equals(googleClientSecret);

        Map<String, Boolean> response = new HashMap<>();
        response.put("googleEnabled", googleEnabled);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/send-otp")
    public ResponseEntity<Map<String, String>> sendOtp(@RequestParam String identifier, @RequestParam String type) {
        String otp = otpService.generateOtp(identifier, type);
        Map<String, String> response = new HashMap<>();
        response.put("message", "OTP sent successfully");
        if (exposeOtpInResponse) {
            response.put("otp", otp);
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<Map<String, String>> verifyOtp(@RequestParam String identifier, @RequestParam String otp,
            @RequestParam String type) {
        try {
            boolean isValid = otpService.verifyOtp(identifier, otp, type);
            Map<String, String> response = new HashMap<>();
            if (isValid) {
                response.put("message", "OTP verified successfully");
                return ResponseEntity.ok(response);
            }
            response.put("message", "Invalid OTP");
            return ResponseEntity.badRequest().body(response);
        } catch (RuntimeException ex) {
            return errorResponse(ex);
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(@RequestParam String email, @RequestParam String otp,
            @RequestParam String newPassword) {
        try {
            boolean isValid = otpService.verifyOtp(email, otp, "PASSWORD_RESET");
            Map<String, String> response = new HashMap<>();
            if (!isValid) {
                response.put("message", "Invalid or expired OTP");
                return ResponseEntity.badRequest().body(response);
            }

            authService.resetPassword(email, newPassword);
            response.put("message", "Password reset successfully");
            return ResponseEntity.ok(response);
        } catch (RuntimeException ex) {
            return errorResponse(ex);
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(
            @RequestBody RegisterRequest request) {
        try {
            return ResponseEntity.ok(authService.register(request));
        } catch (Exception ex) {
            return errorResponse(ex);
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> authenticate(
            @RequestBody AuthenticationRequest request) {
        try {
            return ResponseEntity.ok(authService.authenticate(request));
        } catch (Exception ex) {
            return errorResponse(ex);
        }
    }

    @PostMapping("/phone/send-otp")
    public ResponseEntity<Map<String, String>> sendPhoneOtp(@RequestParam String phoneNumber) {
        try {
            String otp = otpService.generateOtp(phoneNumber, "PHONE_AUTH");
            Map<String, String> response = new HashMap<>();
            response.put("message", "OTP sent to " + phoneNumber);
            if (exposeOtpInResponse) {
                response.put("otp", otp);
            }
            return ResponseEntity.ok(response);
        } catch (RuntimeException ex) {
            return errorResponse(ex);
        }
    }

    @PostMapping("/phone/login")
    public ResponseEntity<?> loginWithPhone(@RequestParam String phoneNumber,
            @RequestParam String otp) {
        try {
            boolean isValid = otpService.verifyOtp(phoneNumber, otp, "PHONE_AUTH");
            if (!isValid) {
                Map<String, String> response = new HashMap<>();
                response.put("message", "Invalid OTP");
                return ResponseEntity.badRequest().body(response);
            }
            return ResponseEntity.ok(authService.loginWithPhone(phoneNumber));
        } catch (RuntimeException ex) {
            return errorResponse(ex);
        }
    }

    @PostMapping("/phone/register")
    public ResponseEntity<?> registerWithPhone(@RequestParam String phoneNumber,
            @RequestParam String otp, @RequestParam Role role) {
        try {
            boolean isValid = otpService.verifyOtp(phoneNumber, otp, "PHONE_AUTH");
            if (!isValid) {
                Map<String, String> response = new HashMap<>();
                response.put("message", "Invalid OTP");
                return ResponseEntity.badRequest().body(response);
            }
            return ResponseEntity.ok(authService.registerWithPhone(phoneNumber, role));
        } catch (RuntimeException ex) {
            return errorResponse(ex);
        }
    }

    private boolean isConfigured(String value) {
        return value != null && !value.isBlank();
    }

    private ResponseEntity<Map<String, String>> errorResponse(Exception ex) {
        Map<String, String> response = new HashMap<>();
        response.put("message", ex.getMessage() == null || ex.getMessage().isBlank() ? "Authentication failed"
                : ex.getMessage());
        return ResponseEntity.badRequest().body(response);
    }
}
