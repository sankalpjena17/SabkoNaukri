package com.sabkonaukri.domain.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "COMPANIES")
public class Company {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "company_seq")
    @SequenceGenerator(name = "company_seq", sequenceName = "COMPANIES_SEQ", allocationSize = 1)
    private Long id;

    @Column(name = "NAME", unique = true, nullable = false)
    private String name;

    @Lob
    @Column(name = "DESCRIPTION")
    private String description;

    @Column(name = "WEBSITE")
    private String website;

    @Column(name = "LOGO_URL")
    private String logoUrl;

    @Column(name = "INDUSTRY")
    private String industry;

    @Column(name = "SIZE")
    private String size;

    @Column(name = "LOCATION")
    private String location;

    @CreationTimestamp
    @Column(name = "CREATED_AT", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "UPDATED_AT")
    private LocalDateTime updatedAt;

    public Company() {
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

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getWebsite() {
        return website;
    }

    public void setWebsite(String website) {
        this.website = website;
    }

    public String getLogoUrl() {
        return logoUrl;
    }

    public void setLogoUrl(String logoUrl) {
        this.logoUrl = logoUrl;
    }

    public String getIndustry() {
        return industry;
    }

    public void setIndustry(String industry) {
        this.industry = industry;
    }

    public String getSize() {
        return size;
    }

    public void setSize(String size) {
        this.size = size;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    // Manual Builder
    public static CompanyBuilder builder() {
        return new CompanyBuilder();
    }

    public static class CompanyBuilder {
        private Company company = new Company();

        public CompanyBuilder name(String name) {
            company.setName(name);
            return this;
        }

        public CompanyBuilder description(String description) {
            company.setDescription(description);
            return this;
        }

        public CompanyBuilder website(String website) {
            company.setWebsite(website);
            return this;
        }

        public CompanyBuilder logoUrl(String logoUrl) {
            company.setLogoUrl(logoUrl);
            return this;
        }

        public CompanyBuilder industry(String industry) {
            company.setIndustry(industry);
            return this;
        }

        public CompanyBuilder size(String size) {
            company.setSize(size);
            return this;
        }

        public CompanyBuilder location(String location) {
            company.setLocation(location);
            return this;
        }

        public Company build() {
            return company;
        }
    }
}
