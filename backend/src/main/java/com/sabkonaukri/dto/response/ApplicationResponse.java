package com.sabkonaukri.dto.response;

import com.sabkonaukri.domain.entity.Application;
import com.sabkonaukri.domain.entity.Company;
import com.sabkonaukri.domain.entity.Job;
import com.sabkonaukri.domain.entity.User;
import com.sabkonaukri.domain.enums.ApplicationStatus;

import java.time.LocalDateTime;

public class ApplicationResponse {

    private Long id;
    private ApplicationStatus status;
    private LocalDateTime appliedDate;
    private LocalDateTime updatedAt;
    private String coverLetter;
    private String resumeUrl;
    private JobSummary job;
    private CandidateSummary candidate;

    public static ApplicationResponse from(Application application, boolean includeCandidate) {
        ApplicationResponse response = new ApplicationResponse();
        response.setId(application.getId());
        response.setStatus(application.getStatus());
        response.setAppliedDate(application.getAppliedDate());
        response.setUpdatedAt(application.getUpdatedAt());
        response.setCoverLetter(application.getCoverLetter());
        response.setResumeUrl(application.getResumeUrl());

        Job job = application.getJob();
        if (job != null) {
            Company company = job.getCompany();
            JobSummary jobSummary = new JobSummary();
            jobSummary.setId(job.getId());
            jobSummary.setTitle(job.getTitle());
            jobSummary.setLocation(job.getLocation());
            jobSummary.setJobType(job.getJobType() != null ? job.getJobType().name() : null);
            jobSummary.setCompany(new CompanySummary(
                    company != null ? company.getId() : null,
                    company != null ? company.getName() : null));
            response.setJob(jobSummary);
        }

        if (includeCandidate) {
            User candidate = application.getCandidate();
            if (candidate != null) {
                CandidateSummary candidateSummary = new CandidateSummary();
                candidateSummary.setId(candidate.getId());
                candidateSummary.setFullName(candidate.getFullName());
                candidateSummary.setEmail(candidate.getEmail());
                candidateSummary.setPhoneNumber(candidate.getPhoneNumber());
                candidateSummary.setResumeUrl(candidate.getResumeUrl());
                candidateSummary.setBio(candidate.getBio());
                candidateSummary.setLocation(candidate.getLocation());
                candidateSummary.setProfileCompletion(candidate.getProfileCompletion());
                response.setCandidate(candidateSummary);
            }
        }

        return response;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public ApplicationStatus getStatus() {
        return status;
    }

    public void setStatus(ApplicationStatus status) {
        this.status = status;
    }

    public LocalDateTime getAppliedDate() {
        return appliedDate;
    }

    public void setAppliedDate(LocalDateTime appliedDate) {
        this.appliedDate = appliedDate;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public String getCoverLetter() {
        return coverLetter;
    }

    public void setCoverLetter(String coverLetter) {
        this.coverLetter = coverLetter;
    }

    public String getResumeUrl() {
        return resumeUrl;
    }

    public void setResumeUrl(String resumeUrl) {
        this.resumeUrl = resumeUrl;
    }

    public JobSummary getJob() {
        return job;
    }

    public void setJob(JobSummary job) {
        this.job = job;
    }

    public CandidateSummary getCandidate() {
        return candidate;
    }

    public void setCandidate(CandidateSummary candidate) {
        this.candidate = candidate;
    }

    public static class JobSummary {
        private Long id;
        private String title;
        private String location;
        private String jobType;
        private CompanySummary company;

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getTitle() {
            return title;
        }

        public void setTitle(String title) {
            this.title = title;
        }

        public String getLocation() {
            return location;
        }

        public void setLocation(String location) {
            this.location = location;
        }

        public String getJobType() {
            return jobType;
        }

        public void setJobType(String jobType) {
            this.jobType = jobType;
        }

        public CompanySummary getCompany() {
            return company;
        }

        public void setCompany(CompanySummary company) {
            this.company = company;
        }
    }

    public static class CompanySummary {
        private Long id;
        private String name;

        public CompanySummary() {
        }

        public CompanySummary(Long id, String name) {
            this.id = id;
            this.name = name;
        }

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }
    }

    public static class CandidateSummary {
        private Long id;
        private String fullName;
        private String email;
        private String phoneNumber;
        private String resumeUrl;
        private String bio;
        private String location;
        private Integer profileCompletion;

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getFullName() {
            return fullName;
        }

        public void setFullName(String fullName) {
            this.fullName = fullName;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPhoneNumber() {
            return phoneNumber;
        }

        public void setPhoneNumber(String phoneNumber) {
            this.phoneNumber = phoneNumber;
        }

        public String getResumeUrl() {
            return resumeUrl;
        }

        public void setResumeUrl(String resumeUrl) {
            this.resumeUrl = resumeUrl;
        }

        public String getBio() {
            return bio;
        }

        public void setBio(String bio) {
            this.bio = bio;
        }

        public String getLocation() {
            return location;
        }

        public void setLocation(String location) {
            this.location = location;
        }

        public Integer getProfileCompletion() {
            return profileCompletion;
        }

        public void setProfileCompletion(Integer profileCompletion) {
            this.profileCompletion = profileCompletion;
        }
    }
}
