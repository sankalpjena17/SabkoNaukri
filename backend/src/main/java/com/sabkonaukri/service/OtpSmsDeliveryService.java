package com.sabkonaukri.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Locale;

@Service
public class OtpSmsDeliveryService {

    private static final Logger log = LoggerFactory.getLogger(OtpSmsDeliveryService.class);

    private final RestTemplate restTemplate;
    private final String provider;
    private final String messageTemplate;
    private final String twilioAccountSid;
    private final String twilioAuthToken;
    private final String twilioFromNumber;
    private final boolean logGeneratedOtp;

    public OtpSmsDeliveryService(
            RestTemplateBuilder restTemplateBuilder,
            @Value("${app.otp.sms.provider:CONSOLE}") String provider,
            @Value("${app.otp.sms.message-template:Your SabkoNaukri OTP is %s. It is valid for 10 minutes.}") String messageTemplate,
            @Value("${app.otp.sms.twilio.account-sid:}") String twilioAccountSid,
            @Value("${app.otp.sms.twilio.auth-token:}") String twilioAuthToken,
            @Value("${app.otp.sms.twilio.from-number:}") String twilioFromNumber,
            @Value("${app.otp.log-generated-otp:true}") boolean logGeneratedOtp) {
        this.restTemplate = restTemplateBuilder.build();
        this.provider = provider;
        this.messageTemplate = messageTemplate;
        this.twilioAccountSid = twilioAccountSid;
        this.twilioAuthToken = twilioAuthToken;
        this.twilioFromNumber = twilioFromNumber;
        this.logGeneratedOtp = logGeneratedOtp;
    }

    public void sendPhoneOtp(String phoneNumber, String otp) {
        String normalizedProvider = normalizeProvider(provider);
        switch (normalizedProvider) {
            case "TWILIO":
                sendViaTwilio(phoneNumber, otp);
                return;
            case "CONSOLE":
                if (logGeneratedOtp) {
                    log.info("PHONE OTP for {}: {}", phoneNumber, otp);
                }
                return;
            default:
                throw new RuntimeException("Unsupported OTP SMS provider: " + provider);
        }
    }

    private void sendViaTwilio(String phoneNumber, String otp) {
        if (isBlank(twilioAccountSid) || isBlank(twilioAuthToken) || isBlank(twilioFromNumber)) {
            throw new RuntimeException("Twilio SMS is not configured. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_FROM_NUMBER.");
        }

        String url = "https://api.twilio.com/2010-04-01/Accounts/" + twilioAccountSid + "/Messages.json";
        String message = buildMessage(otp);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);
        headers.set(HttpHeaders.AUTHORIZATION, "Basic " + basicAuth(twilioAccountSid, twilioAuthToken));

        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("To", phoneNumber);
        form.add("From", twilioFromNumber);
        form.add("Body", message);

        ResponseEntity<String> response = restTemplate.postForEntity(url, new HttpEntity<>(form, headers), String.class);
        if (!response.getStatusCode().is2xxSuccessful()) {
            throw new RuntimeException("Failed to send OTP via Twilio. Please try again.");
        }
    }

    private String buildMessage(String otp) {
        if (messageTemplate == null || messageTemplate.isBlank()) {
            return "Your SabkoNaukri OTP is " + otp + ". It is valid for 10 minutes.";
        }
        if (!messageTemplate.contains("%s")) {
            return messageTemplate + " " + otp;
        }
        return String.format(messageTemplate, otp);
    }

    private String normalizeProvider(String rawProvider) {
        if (rawProvider == null || rawProvider.isBlank()) {
            return "CONSOLE";
        }
        return rawProvider.trim().toUpperCase(Locale.ROOT);
    }

    private String basicAuth(String username, String password) {
        String value = username + ":" + password;
        return Base64.getEncoder().encodeToString(value.getBytes(StandardCharsets.UTF_8));
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
