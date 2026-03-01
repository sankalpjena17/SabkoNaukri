package com.sabkonaukri.controller;

import com.sabkonaukri.domain.entity.User;
import com.sabkonaukri.domain.enums.Role;
import com.sabkonaukri.repository.ApplicationRepository;
import com.sabkonaukri.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;
    private final ApplicationRepository applicationRepository;

    public UserController(UserRepository userRepository, ApplicationRepository applicationRepository) {
        this.userRepository = userRepository;
        this.applicationRepository = applicationRepository;
    }

    @GetMapping("/profile")
    public ResponseEntity<User> getProfile(@AuthenticationPrincipal UserDetails userDetails) {
        return userRepository.findByEmail(userDetails.getUsername())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/recruiter/candidates/{candidateId}")
    public ResponseEntity<?> getCandidateProfileForRecruiter(
            @PathVariable Long candidateId,
            @AuthenticationPrincipal UserDetails userDetails) {
        User recruiter = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();

        if (recruiter.getRole() != Role.RECRUITER) {
            return ResponseEntity.status(403).body("Only recruiters can access candidate profiles.");
        }

        User candidate = userRepository.findById(candidateId).orElse(null);
        if (candidate == null || candidate.getRole() != Role.CANDIDATE) {
            return ResponseEntity.status(404).body("Candidate not found.");
        }

        boolean hasAccess = applicationRepository.existsByCandidateIdAndJobPostedById(candidateId, recruiter.getId());
        if (!hasAccess) {
            return ResponseEntity.status(403).body("You can only view profiles of candidates who applied to your jobs.");
        }

        return ResponseEntity.ok(candidate);
    }

    @PutMapping("/profile")
    public ResponseEntity<User> updateProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody User updatedUser) {
        return userRepository.findByEmail(userDetails.getUsername())
                .map(user -> {
                    if (updatedUser.getFullName() != null && !updatedUser.getFullName().isBlank()) {
                        user.setFullName(updatedUser.getFullName().trim());
                    }

                    user.setPhoneNumber(trimToNull(updatedUser.getPhoneNumber()));
                    user.setBio(trimToNull(updatedUser.getBio()));
                    user.setLocation(trimToNull(updatedUser.getLocation()));
                    user.setResumeUrl(trimToNull(updatedUser.getResumeUrl()));
                    user.setProfileCompletion(calculateProfileCompletion(user));

                    // Role updates are intentionally blocked from profile edits to prevent
                    // accidental candidate/recruiter switching.
                    return ResponseEntity.ok(userRepository.save(user));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    private Integer calculateProfileCompletion(User user) {
        int total = 5;
        int complete = 0;

        if (isFilled(user.getFullName())) {
            complete++;
        }
        if (isFilled(user.getPhoneNumber())) {
            complete++;
        }
        if (isFilled(user.getLocation())) {
            complete++;
        }
        if (isFilled(user.getBio())) {
            complete++;
        }
        if (isFilled(user.getResumeUrl())) {
            complete++;
        }

        return (complete * 100) / total;
    }

    private boolean isFilled(String value) {
        return value != null && !value.isBlank();
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }

        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
