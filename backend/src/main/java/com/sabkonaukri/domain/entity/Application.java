package com.sabkonaukri.domain.entity;

import com.sabkonaukri.domain.enums.ApplicationStatus;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "APPLICATIONS", uniqueConstraints = {
        @UniqueConstraint(columnNames = { "JOB_ID", "CANDIDATE_ID" })
})
public class Application {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "app_seq")
    @SequenceGenerator(name = "app_seq", sequenceName = "APPLICATIONS_SEQ", allocationSize = 1)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "JOB_ID", nullable = false)
    private Job job;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "CANDIDATE_ID", nullable = false)
    private User candidate;

    @Enumerated(EnumType.STRING)
    @Column(name = "STATUS")
    private ApplicationStatus status;

    @Lob
    @Column(name = "COVER_LETTER")
    private String coverLetter;

    @Column(name = "RESUME_URL")
    private String resumeUrl;

    @CreationTimestamp
    @Column(name = "APPLIED_DATE", updatable = false)
    private LocalDateTime appliedDate;

    @UpdateTimestamp
    @Column(name = "UPDATED_AT")
    private LocalDateTime updatedAt;

    public Application() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Job getJob() {
        return job;
    }

    public void setJob(Job job) {
        this.job = job;
    }

    public User getCandidate() {
        return candidate;
    }

    public void setCandidate(User candidate) {
        this.candidate = candidate;
    }

    public ApplicationStatus getStatus() {
        return status;
    }

    public void setStatus(ApplicationStatus status) {
        this.status = status;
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

    public LocalDateTime getAppliedDate() {
        return appliedDate;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    // Manual Builder
    public static ApplicationBuilder builder() {
        return new ApplicationBuilder();
    }

    public static class ApplicationBuilder {
        private Application application = new Application();

        public ApplicationBuilder job(Job job) {
            application.setJob(job);
            return this;
        }

        public ApplicationBuilder candidate(User candidate) {
            application.setCandidate(candidate);
            return this;
        }

        public ApplicationBuilder status(ApplicationStatus status) {
            application.setStatus(status);
            return this;
        }

        public ApplicationBuilder coverLetter(String coverLetter) {
            application.setCoverLetter(coverLetter);
            return this;
        }

        public ApplicationBuilder resumeUrl(String resumeUrl) {
            application.setResumeUrl(resumeUrl);
            return this;
        }

        public Application build() {
            return application;
        }
    }
}
