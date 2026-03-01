package com.sabkonaukri.controller;

import com.sabkonaukri.domain.entity.Company;
import com.sabkonaukri.domain.entity.Job;
import com.sabkonaukri.domain.entity.User;
import com.sabkonaukri.domain.enums.Role;
import com.sabkonaukri.repository.CompanyRepository;
import com.sabkonaukri.repository.JobRepository;
import com.sabkonaukri.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobRepository jobRepository;
    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;

    public JobController(JobRepository jobRepository, CompanyRepository companyRepository, UserRepository userRepository) {
        this.jobRepository = jobRepository;
        this.companyRepository = companyRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<Job>> getAllJobs() {
        return ResponseEntity.ok(jobRepository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Job> getJobById(@PathVariable Long id) {
        return jobRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/my-jobs")
    public ResponseEntity<?> getMyJobs(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();

        if (user.getRole() != Role.RECRUITER) {
            return ResponseEntity.status(403).body("Only recruiters can access posted jobs.");
        }

        return ResponseEntity.ok(jobRepository.findByPostedByIdOrderByPostedDateDesc(user.getId()));
    }

    @PostMapping
    public ResponseEntity<?> createJob(@RequestBody Job job, @AuthenticationPrincipal UserDetails userDetails) {
        User recruiter = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();

        if (recruiter.getRole() != Role.RECRUITER) {
            return ResponseEntity.status(403).body("Only recruiters can post jobs.");
        }

        if (job.getTitle() == null || job.getTitle().isBlank()) {
            return ResponseEntity.badRequest().body("Job title is required.");
        }

        if (job.getCompany() == null || job.getCompany().getId() == null) {
            return ResponseEntity.badRequest().body("Company is required.");
        }

        Company company = companyRepository.findById(job.getCompany().getId())
                .orElse(null);
        if (company == null) {
            return ResponseEntity.badRequest().body("Selected company does not exist.");
        }

        job.setCompany(company);
        job.setPostedBy(recruiter);
        job.setPostedDate(LocalDateTime.now());
        if (job.getStatus() == null || job.getStatus().isBlank()) {
            job.setStatus("ACTIVE");
        }

        return ResponseEntity.ok(jobRepository.save(job));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateJob(
            @PathVariable Long id,
            @RequestBody Job updatedJob,
            @AuthenticationPrincipal UserDetails userDetails) {
        User recruiter = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();

        if (recruiter.getRole() != Role.RECRUITER) {
            return ResponseEntity.status(403).body("Only recruiters can update jobs.");
        }

        Job job = jobRepository.findById(id).orElse(null);
        if (job == null || job.getPostedBy() == null || !job.getPostedBy().getId().equals(recruiter.getId())) {
            return ResponseEntity.status(404).body("Job not found for this recruiter.");
        }

        if (updatedJob.getTitle() != null && !updatedJob.getTitle().isBlank()) {
            job.setTitle(updatedJob.getTitle().trim());
        }
        if (updatedJob.getDescription() != null) {
            job.setDescription(trimToNull(updatedJob.getDescription()));
        }
        if (updatedJob.getLocation() != null) {
            job.setLocation(trimToNull(updatedJob.getLocation()));
        }
        if (updatedJob.getSalaryMin() != null) {
            job.setSalaryMin(updatedJob.getSalaryMin());
        }
        if (updatedJob.getSalaryMax() != null) {
            job.setSalaryMax(updatedJob.getSalaryMax());
        }
        if (updatedJob.getExperienceMin() != null) {
            job.setExperienceMin(updatedJob.getExperienceMin());
        }
        if (updatedJob.getExperienceMax() != null) {
            job.setExperienceMax(updatedJob.getExperienceMax());
        }
        if (updatedJob.getJobType() != null) {
            job.setJobType(updatedJob.getJobType());
        }
        if (updatedJob.getDeadline() != null) {
            job.setDeadline(updatedJob.getDeadline());
        }
        if (updatedJob.getRequiredSkills() != null) {
            job.setRequiredSkills(trimToNull(updatedJob.getRequiredSkills()));
        }
        if (updatedJob.getStatus() != null) {
            try {
                job.setStatus(normalizeJobStatus(updatedJob.getStatus()));
            } catch (IllegalArgumentException ex) {
                return ResponseEntity.badRequest().body(ex.getMessage());
            }
        }

        if (updatedJob.getCompany() != null && updatedJob.getCompany().getId() != null) {
            Company company = companyRepository.findById(updatedJob.getCompany().getId()).orElse(null);
            if (company == null) {
                return ResponseEntity.badRequest().body("Selected company does not exist.");
            }
            job.setCompany(company);
        }

        return ResponseEntity.ok(jobRepository.save(job));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateJobStatus(
            @PathVariable Long id,
            @RequestParam String status,
            @AuthenticationPrincipal UserDetails userDetails) {
        User recruiter = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();

        if (recruiter.getRole() != Role.RECRUITER) {
            return ResponseEntity.status(403).body("Only recruiters can update job status.");
        }

        Job job = jobRepository.findById(id).orElse(null);
        if (job == null || job.getPostedBy() == null || !job.getPostedBy().getId().equals(recruiter.getId())) {
            return ResponseEntity.status(404).body("Job not found for this recruiter.");
        }

        try {
            job.setStatus(normalizeJobStatus(status));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
        return ResponseEntity.ok(jobRepository.save(job));
    }

    private String normalizeJobStatus(String status) {
        if (status == null || status.isBlank()) {
            return "ACTIVE";
        }

        String normalized = status.trim().toUpperCase();
        if (!normalized.equals("ACTIVE") && !normalized.equals("CLOSED") && !normalized.equals("DRAFT")) {
            throw new IllegalArgumentException("Invalid job status. Use ACTIVE, CLOSED, or DRAFT.");
        }

        return normalized;
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
