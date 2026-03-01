package com.sabkonaukri.domain.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.sabkonaukri.domain.enums.JobType;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "JOBS")
public class Job {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "job_seq")
    @SequenceGenerator(name = "job_seq", sequenceName = "JOBS_SEQ", allocationSize = 1)
    private Long id;

    @Column(name = "TITLE", nullable = false)
    private String title;

    @Lob
    @Column(name = "DESCRIPTION")
    private String description;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "COMPANY_ID")
    private Company company;

    @Column(name = "LOCATION")
    private String location;

    @Column(name = "SALARY_MIN")
    private Double salaryMin;

    @Column(name = "SALARY_MAX")
    private Double salaryMax;

    @Column(name = "EXPERIENCE_MIN")
    private Integer experienceMin;

    @Column(name = "EXPERIENCE_MAX")
    private Integer experienceMax;

    @Enumerated(EnumType.STRING)
    @Column(name = "JOB_TYPE")
    private JobType jobType;

    @Column(name = "STATUS")
    private String status; // ACTIVE, CLOSED, DRAFT

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "POSTED_BY")
    private User postedBy;

    @Column(name = "POSTED_DATE")
    private LocalDateTime postedDate;

    @Column(name = "DEADLINE")
    private LocalDateTime deadline;

    @Lob
    @Column(name = "REQUIRED_SKILLS")
    private String requiredSkills;

    @CreationTimestamp
    @Column(name = "CREATED_AT", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "UPDATED_AT")
    private LocalDateTime updatedAt;

    public Job() {
    }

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

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Company getCompany() {
        return company;
    }

    public void setCompany(Company company) {
        this.company = company;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public Double getSalaryMin() {
        return salaryMin;
    }

    public void setSalaryMin(Double salaryMin) {
        this.salaryMin = salaryMin;
    }

    public Double getSalaryMax() {
        return salaryMax;
    }

    public void setSalaryMax(Double salaryMax) {
        this.salaryMax = salaryMax;
    }

    public Integer getExperienceMin() {
        return experienceMin;
    }

    public void setExperienceMin(Integer experienceMin) {
        this.experienceMin = experienceMin;
    }

    public Integer getExperienceMax() {
        return experienceMax;
    }

    public void setExperienceMax(Integer experienceMax) {
        this.experienceMax = experienceMax;
    }

    public JobType getJobType() {
        return jobType;
    }

    public void setJobType(JobType jobType) {
        this.jobType = jobType;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public User getPostedBy() {
        return postedBy;
    }

    public void setPostedBy(User postedBy) {
        this.postedBy = postedBy;
    }

    public LocalDateTime getPostedDate() {
        return postedDate;
    }

    public void setPostedDate(LocalDateTime postedDate) {
        this.postedDate = postedDate;
    }

    public LocalDateTime getDeadline() {
        return deadline;
    }

    public void setDeadline(LocalDateTime deadline) {
        this.deadline = deadline;
    }

    public String getRequiredSkills() {
        return requiredSkills;
    }

    public void setRequiredSkills(String requiredSkills) {
        this.requiredSkills = requiredSkills;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    // Manual Builder
    public static JobBuilder builder() {
        return new JobBuilder();
    }

    public static class JobBuilder {
        private Job job = new Job();

        public JobBuilder title(String title) {
            job.setTitle(title);
            return this;
        }

        public JobBuilder description(String description) {
            job.setDescription(description);
            return this;
        }

        public JobBuilder company(Company company) {
            job.setCompany(company);
            return this;
        }

        public JobBuilder location(String location) {
            job.setLocation(location);
            return this;
        }

        public JobBuilder salaryMin(Double salaryMin) {
            job.setSalaryMin(salaryMin);
            return this;
        }

        public JobBuilder salaryMax(Double salaryMax) {
            job.setSalaryMax(salaryMax);
            return this;
        }

        public JobBuilder experienceMin(Integer experienceMin) {
            job.setExperienceMin(experienceMin);
            return this;
        }

        public JobBuilder experienceMax(Integer experienceMax) {
            job.setExperienceMax(experienceMax);
            return this;
        }

        public JobBuilder jobType(JobType jobType) {
            job.setJobType(jobType);
            return this;
        }

        public JobBuilder status(String status) {
            job.setStatus(status);
            return this;
        }

        public JobBuilder postedBy(User postedBy) {
            job.setPostedBy(postedBy);
            return this;
        }

        public JobBuilder postedDate(LocalDateTime postedDate) {
            job.setPostedDate(postedDate);
            return this;
        }

        public JobBuilder deadline(LocalDateTime deadline) {
            job.setDeadline(deadline);
            return this;
        }

        public JobBuilder requiredSkills(String requiredSkills) {
            job.setRequiredSkills(requiredSkills);
            return this;
        }

        public Job build() {
            return job;
        }
    }
}
