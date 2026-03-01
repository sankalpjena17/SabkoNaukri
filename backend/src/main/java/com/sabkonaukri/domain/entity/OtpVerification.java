package com.sabkonaukri.domain.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "OTP_VERIFICATIONS")
public class OtpVerification {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "otp_seq")
    @SequenceGenerator(name = "otp_seq", sequenceName = "OTP_SEQ", allocationSize = 1)
    private Long id;

    @Column(name = "IDENTIFIER", nullable = false)
    private String identifier;

    @Column(name = "TYPE")
    private String type;

    @Column(name = "OTP", nullable = false)
    private String otp;

    @Column(name = "EXPIRY_TIME", nullable = false)
    private LocalDateTime expiryTime;

    @Column(name = "ATTEMPT_COUNT")
    private Integer attemptCount = 0;

    @Column(name = "IS_VERIFIED")
    private Boolean isVerified = false;

    public OtpVerification() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getIdentifier() {
        return identifier;
    }

    public void setIdentifier(String identifier) {
        this.identifier = identifier;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getOtp() {
        return otp;
    }

    public void setOtp(String otp) {
        this.otp = otp;
    }

    public LocalDateTime getExpiryTime() {
        return expiryTime;
    }

    public void setExpiryTime(LocalDateTime expiryTime) {
        this.expiryTime = expiryTime;
    }

    public Integer getAttemptCount() {
        return attemptCount;
    }

    public void setAttemptCount(Integer attemptCount) {
        this.attemptCount = attemptCount;
    }

    public Boolean getIsVerified() {
        return isVerified;
    }

    public void setIsVerified(Boolean isVerified) {
        this.isVerified = isVerified;
    }

    // Manual Builder
    public static OtpVerificationBuilder builder() {
        return new OtpVerificationBuilder();
    }

    public static class OtpVerificationBuilder {
        private OtpVerification otpVerification = new OtpVerification();

        public OtpVerificationBuilder identifier(String identifier) {
            otpVerification.setIdentifier(identifier);
            return this;
        }

        public OtpVerificationBuilder type(String type) {
            otpVerification.setType(type);
            return this;
        }

        public OtpVerificationBuilder otp(String otp) {
            otpVerification.setOtp(otp);
            return this;
        }

        public OtpVerificationBuilder expiryTime(LocalDateTime expiryTime) {
            otpVerification.setExpiryTime(expiryTime);
            return this;
        }

        public OtpVerificationBuilder attemptCount(Integer attemptCount) {
            otpVerification.setAttemptCount(attemptCount);
            return this;
        }

        public OtpVerificationBuilder isVerified(Boolean isVerified) {
            otpVerification.setIsVerified(isVerified);
            return this;
        }

        public OtpVerification build() {
            return otpVerification;
        }
    }
}
