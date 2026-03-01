package com.sabkonaukri.security;

import com.sabkonaukri.domain.entity.User;
import com.sabkonaukri.domain.enums.Role;
import com.sabkonaukri.repository.UserRepository;
import com.sabkonaukri.service.JwtService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.UUID;

@Component
public class OAuth2LoginSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public OAuth2LoginSuccessHandler(JwtService jwtService, UserRepository userRepository) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Value("${frontend.url:http://localhost:3000}")
    private String frontendUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
            Authentication authentication) throws IOException, ServletException {
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();
        String email = oAuth2User.getAttribute("email");
        String name = oAuth2User.getAttribute("name");

        if (email == null || email.isBlank()) {
            getRedirectStrategy().sendRedirect(request, response, frontendUrl + "/login?error=google-email-missing");
            return;
        }

        String normalizedEmail = email.trim().toLowerCase();
        String normalizedName = (name == null || name.isBlank()) ? normalizedEmail : name.trim();

        User user = userRepository.findByEmail(normalizedEmail)
                .map(existing -> {
                    if (existing.getFullName() == null || existing.getFullName().isBlank()) {
                        existing.setFullName(normalizedName);
                    }
                    existing.setEmailVerified(true);
                    if (existing.getRole() == null) {
                        existing.setRole(Role.CANDIDATE);
                    }
                    if (existing.getPassword() == null || existing.getPassword().isBlank()) {
                        existing.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
                    }
                    existing.setIsActive(true);
                    return userRepository.save(existing);
                })
                .orElseGet(() -> {
                    User newUser = User.builder()
                            .email(normalizedEmail)
                            .fullName(normalizedName)
                            .role(Role.CANDIDATE)
                            .isActive(true)
                            .emailVerified(true)
                            .password(passwordEncoder.encode(UUID.randomUUID().toString()))
                            .build();
                    return userRepository.save(newUser);
                });

        String token = jwtService.generateToken(user);
        getRedirectStrategy().sendRedirect(request, response, frontendUrl + "/login?token=" + token);
    }
}
