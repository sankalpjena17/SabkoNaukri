package com.sabkonaukri.controller;

import com.sabkonaukri.domain.entity.Application;
import com.sabkonaukri.domain.entity.Job;
import com.sabkonaukri.domain.entity.User;
import com.sabkonaukri.domain.enums.ApplicationStatus;
import com.sabkonaukri.domain.enums.Role;
import com.sabkonaukri.dto.response.ApplicationResponse;
import com.sabkonaukri.repository.ApplicationRepository;
import com.sabkonaukri.repository.JobRepository;
import com.sabkonaukri.repository.UserRepository;
import com.sabkonaukri.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public ApplicationController(ApplicationRepository applicationRepository,
            JobRepository jobRepository,
            UserRepository userRepository,
            NotificationService notificationService) {
        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @PostMapping
    public ResponseEntity<?> applyForJob(
            @RequestParam Long jobId,
            @RequestBody(required = false) Application application,
            @AuthenticationPrincipal UserDetails userDetails) {
        User candidate = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (candidate.getRole() != Role.CANDIDATE) {
            return ResponseEntity.status(403).body("Only candidates can apply for jobs.");
        }

        Job job = jobRepository.findById(jobId).orElse(null);
        if (job == null) {
            return ResponseEntity.badRequest().body("Job not found.");
        }

        if (applicationRepository.existsByJobIdAndCandidateId(jobId, candidate.getId())) {
            return ResponseEntity.badRequest().body("Already applied for this job");
        }

        String requestedResume = trimToNull(application == null ? null : application.getResumeUrl());
        String profileResume = trimToNull(candidate.getResumeUrl());
        String resolvedResume = requestedResume != null ? requestedResume : profileResume;

        if (resolvedResume == null) {
            return ResponseEntity.badRequest()
                    .body("Resume URL is required. Add your resume in profile or provide it while applying.");
        }

        Application newApplication = new Application();
        newApplication.setJob(job);
        newApplication.setCandidate(candidate);
        newApplication.setStatus(ApplicationStatus.PENDING);
        newApplication.setResumeUrl(resolvedResume);

        if (application != null) {
            newApplication.setCoverLetter(trimToNull(application.getCoverLetter()));
        }

        Application saved = applicationRepository.save(newApplication);
        notificationService.notifyNewApplication(saved);
        return ResponseEntity.ok(ApplicationResponse.from(saved, false));
    }

    @GetMapping("/my-applications")
    public ResponseEntity<?> getMyApplications(
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow();

        if (user.getRole() != Role.CANDIDATE) {
            return ResponseEntity.status(403).body("Only candidates can access this endpoint.");
        }

        List<ApplicationResponse> response = applicationRepository
                .findDetailedByCandidateIdOrderByAppliedDateDesc(user.getId())
                .stream()
                .map(app -> ApplicationResponse.from(app, false))
                .toList();

        return ResponseEntity.ok(response);
    }

    @GetMapping("/recruiter")
    public ResponseEntity<?> getRecruiterApplications(@AuthenticationPrincipal UserDetails userDetails) {
        User recruiter = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();

        if (recruiter.getRole() != Role.RECRUITER) {
            return ResponseEntity.status(403).body("Only recruiters can access this endpoint.");
        }

        List<ApplicationResponse> response = applicationRepository
                .findDetailedByJobPostedByIdOrderByAppliedDateDesc(recruiter.getId())
                .stream()
                .map(app -> ApplicationResponse.from(app, true))
                .toList();

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{applicationId}/status")
    public ResponseEntity<?> updateApplicationStatus(
            @PathVariable Long applicationId,
            @RequestParam ApplicationStatus status,
            @AuthenticationPrincipal UserDetails userDetails) {
        User recruiter = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();

        if (recruiter.getRole() != Role.RECRUITER) {
            return ResponseEntity.status(403).body("Only recruiters can update application status.");
        }

        Application application = applicationRepository
                .findDetailedByIdAndJobPostedById(applicationId, recruiter.getId())
                .orElse(null);

        if (application == null) {
            return ResponseEntity.status(404).body("Application not found for this recruiter.");
        }

        ApplicationStatus previousStatus = application.getStatus();
        application.setStatus(status);
        Application updated = applicationRepository.save(application);
        notificationService.notifyApplicationStatusUpdated(updated, previousStatus);
        return ResponseEntity.ok(ApplicationResponse.from(updated, true));
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }

        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
