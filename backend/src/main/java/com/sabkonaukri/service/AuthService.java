package com.sabkonaukri.service;

import com.sabkonaukri.domain.entity.User;
import com.sabkonaukri.domain.enums.Role;
import com.sabkonaukri.dto.request.AuthenticationRequest;
import com.sabkonaukri.dto.request.RegisterRequest;
import com.sabkonaukri.dto.response.AuthenticationResponse;
import com.sabkonaukri.repository.UserRepository;
import com.sabkonaukri.util.PhoneNumberNormalizer;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder,
            JwtService jwtService, AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    public AuthenticationResponse register(RegisterRequest request) {
        String normalizedEmail = normalizeEmail(request.getEmail());
        Role requestedRole = normalizePublicRole(request.getRole());

        if (normalizedEmail.isBlank()) {
            throw new RuntimeException("Email is required.");
        }
        if (request.getPassword() == null || request.getPassword().isBlank()) {
            throw new RuntimeException("Password is required.");
        }
        if (request.getFullName() == null || request.getFullName().isBlank()) {
            throw new RuntimeException("Full name is required.");
        }

        var existingUser = userRepository.findByEmail(normalizedEmail).orElse(null);
        if (existingUser != null) {
            if (existingUser.getRole() != null && existingUser.getRole() != requestedRole) {
                throw new RuntimeException("This email is already registered as " + existingUser.getRole().name()
                        + ". One account can have only one role.");
            }
            throw new RuntimeException("Email already registered. Please login.");
        }

        var user = User.builder()
                .fullName(request.getFullName().trim())
                .email(normalizedEmail)
                .password(passwordEncoder.encode(request.getPassword()))
                .role(requestedRole)
                .isActive(true)
                .emailVerified(false)
                .build();

        userRepository.save(user);
        return buildTokenResponse(user);
    }

    public AuthenticationResponse authenticate(AuthenticationRequest request) {
        String normalizedEmail = normalizeEmail(request.getEmail());

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        normalizedEmail,
                        request.getPassword()));

        var user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow();

        return buildTokenResponse(user);
    }

    public void resetPassword(String email, String newPassword) {
        String normalizedEmail = normalizeEmail(email);

        var user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    public AuthenticationResponse loginWithPhone(String phoneNumber) {
        String normalizedPhone = normalizePhone(phoneNumber);
        if (normalizedPhone.isBlank()) {
            throw new RuntimeException("Phone number is required.");
        }

        User user = userRepository.findByPhoneNumber(normalizedPhone)
                .orElseThrow(() -> new RuntimeException("No account found for this phone number. Please register first."));

        return buildTokenResponse(user);
    }

    public AuthenticationResponse registerWithPhone(String phoneNumber, Role role) {
        String normalizedPhone = normalizePhone(phoneNumber);
        Role requestedRole = normalizePublicRole(role);
        if (normalizedPhone.isBlank()) {
            throw new RuntimeException("Phone number is required.");
        }

        User user = userRepository.findByPhoneNumber(normalizedPhone)
                .orElse(null);

        if (user != null) {
            if (user.getRole() != null && user.getRole() != requestedRole) {
                throw new RuntimeException("This phone number is already registered as " + user.getRole().name()
                        + ". One account can have only one role.");
            }
            if (user.getRole() == null) {
                user.setRole(requestedRole);
                user = userRepository.save(user);
            }
            return buildTokenResponse(user);
        }

        User newUser = createPhoneUser(normalizedPhone, requestedRole);
        return buildTokenResponse(newUser);
    }

    private User createPhoneUser(String normalizedPhone, Role role) {
        String fallbackName = normalizedPhone.length() >= 4
                ? normalizedPhone.substring(normalizedPhone.length() - 4)
                : normalizedPhone;

        User user = User.builder()
                .fullName("User " + fallbackName)
                .email(buildPhoneAliasEmail(normalizedPhone))
                .phoneNumber(normalizedPhone)
                .password(passwordEncoder.encode(UUID.randomUUID().toString()))
                .role(role)
                .isActive(true)
                .emailVerified(false)
                .build();

        return userRepository.save(user);
    }

    private String buildPhoneAliasEmail(String normalizedPhone) {
        String digits = normalizedPhone.replaceAll("\\D", "");
        if (digits.isBlank()) {
            digits = UUID.randomUUID().toString().replace("-", "");
        }
        return "phone." + digits + "@auth.sabkonaukri.local";
    }

    private AuthenticationResponse buildTokenResponse(User user) {
        var jwtToken = jwtService.generateToken(user);
        return AuthenticationResponse.builder()
                .token(jwtToken)
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole() == null ? null : user.getRole().name())
                .build();
    }

    private Role normalizePublicRole(Role role) {
        if (role == null) {
            return Role.CANDIDATE;
        }
        if (role != Role.CANDIDATE && role != Role.RECRUITER) {
            throw new RuntimeException("Invalid account type.");
        }
        return role;
    }

    private String normalizeEmail(String email) {
        if (email == null) {
            return "";
        }
        return email.trim().toLowerCase();
    }

    private String normalizePhone(String phoneNumber) {
        return PhoneNumberNormalizer.normalize(phoneNumber);
    }
}
