package com.sabkonaukri.service;

import com.sabkonaukri.domain.entity.OtpVerification;
import com.sabkonaukri.repository.OtpRepository;
import com.sabkonaukri.util.PhoneNumberNormalizer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

@Service
public class OtpService {

    private static final Logger log = LoggerFactory.getLogger(OtpService.class);

    private final OtpRepository otpRepository;
    private final OtpSmsDeliveryService otpSmsDeliveryService;
    private final boolean logGeneratedOtp;

    public OtpService(
            OtpRepository otpRepository,
            OtpSmsDeliveryService otpSmsDeliveryService,
            @Value("${app.otp.log-generated-otp:true}") boolean logGeneratedOtp) {
        this.otpRepository = otpRepository;
        this.otpSmsDeliveryService = otpSmsDeliveryService;
        this.logGeneratedOtp = logGeneratedOtp;
    }

    public String generateOtp(String identifier, String type) {
        String normalizedIdentifier = normalizeIdentifierByType(identifier, type);
        String normalizedType = normalizeType(type);

        List<OtpVerification> activeOtps = otpRepository
                .findByIdentifierAndTypeAndIsVerifiedFalseOrderByIdDesc(normalizedIdentifier, normalizedType);
        if (!activeOtps.isEmpty()) {
            activeOtps.forEach(record -> record.setIsVerified(true));
            otpRepository.saveAll(activeOtps);
        }

        String otp = String.format("%06d", new Random().nextInt(1_000_000));

        OtpVerification otpVerification = OtpVerification.builder()
                .identifier(normalizedIdentifier)
                .otp(otp)
                .type(normalizedType)
                .expiryTime(LocalDateTime.now().plusMinutes(10))
                .isVerified(false)
                .attemptCount(0)
                .build();

        otpRepository.save(otpVerification);

        if ("PHONE_AUTH".equals(normalizedType)) {
            try {
                otpSmsDeliveryService.sendPhoneOtp(normalizedIdentifier, otp);
            } catch (RuntimeException ex) {
                otpRepository.delete(otpVerification);
                throw ex;
            }
        } else if (logGeneratedOtp) {
            log.info("OTP generated for {} ({})", normalizedIdentifier, normalizedType);
        }

        return otp;
    }

    public boolean verifyOtp(String identifier, String otp, String type) {
        String normalizedIdentifier = normalizeIdentifierByType(identifier, type);
        String normalizedType = normalizeType(type);

        var otpRecord = otpRepository
                .findTopByIdentifierAndTypeAndIsVerifiedFalseOrderByIdDesc(normalizedIdentifier, normalizedType)
                .orElseThrow(() -> new RuntimeException("OTP not found or expired"));

        if (otpRecord.getExpiryTime().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("OTP expired");
        }

        int attempts = otpRecord.getAttemptCount() == null ? 0 : otpRecord.getAttemptCount();
        if (attempts >= 5) {
            throw new RuntimeException("Too many invalid attempts. Request a new OTP.");
        }

        if (!otpRecord.getOtp().equals(otp)) {
            otpRecord.setAttemptCount(attempts + 1);
            otpRepository.save(otpRecord);
            return false;
        }

        otpRecord.setIsVerified(true);
        otpRepository.save(otpRecord);
        return true;
    }

    private String normalizeIdentifierByType(String identifier, String type) {
        if (identifier == null) {
            return "";
        }

        String normalizedType = normalizeType(type);
        if ("PHONE_AUTH".equals(normalizedType)) {
            return PhoneNumberNormalizer.normalize(identifier);
        }

        return identifier.trim().toLowerCase();
    }

    private String normalizeType(String type) {
        if (type == null) {
            return "";
        }

        return type.trim().toUpperCase();
    }
}
