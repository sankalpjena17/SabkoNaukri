package com.sabkonaukri.service;

import com.sabkonaukri.domain.entity.Application;
import com.sabkonaukri.domain.entity.Job;
import com.sabkonaukri.domain.entity.Notification;
import com.sabkonaukri.domain.entity.User;
import com.sabkonaukri.domain.enums.ApplicationStatus;
import com.sabkonaukri.domain.enums.NotificationType;
import com.sabkonaukri.repository.NotificationRepository;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public void notifyNewApplication(Application application) {
        if (application == null || application.getJob() == null || application.getCandidate() == null) {
            return;
        }

        User recruiter = application.getJob().getPostedBy();
        User candidate = application.getCandidate();
        Job job = application.getJob();

        if (recruiter == null || recruiter.getId() == null || recruiter.getId().equals(candidate.getId())) {
            return;
        }

        String title = "New application received";
        String message = safeName(candidate.getFullName()) + " applied for " + safeTitle(job.getTitle()) + ".";
        createNotification(recruiter, candidate, NotificationType.APPLICATION_SUBMITTED, title, message, application, job);
    }

    public void notifyApplicationStatusUpdated(Application application, ApplicationStatus previousStatus) {
        if (application == null || application.getCandidate() == null || application.getJob() == null) {
            return;
        }

        User candidate = application.getCandidate();
        User recruiter = application.getJob().getPostedBy();
        Job job = application.getJob();
        ApplicationStatus nextStatus = application.getStatus();

        if (nextStatus == null) {
            return;
        }
        if (previousStatus != null && previousStatus == nextStatus) {
            return;
        }

        String title = "Application status updated";
        String message = "Your application for " + safeTitle(job.getTitle()) + " is now " + nextStatus.name() + ".";
        createNotification(candidate, recruiter, NotificationType.APPLICATION_STATUS_UPDATED, title, message, application, job);
    }

    public void notifyNewChatMessage(Application application, User sender, String rawMessage) {
        if (application == null || sender == null) {
            return;
        }

        User candidate = application.getCandidate();
        User recruiter = application.getJob() != null ? application.getJob().getPostedBy() : null;
        if (candidate == null || recruiter == null) {
            return;
        }

        User recipient;
        if (sender.getId() != null && sender.getId().equals(candidate.getId())) {
            recipient = recruiter;
        } else if (sender.getId() != null && sender.getId().equals(recruiter.getId())) {
            recipient = candidate;
        } else {
            return;
        }

        String preview = trimMessage(rawMessage);
        String title = "New message on application chat";
        String message = safeName(sender.getFullName()) + ": " + preview;
        createNotification(recipient, sender, NotificationType.CHAT_MESSAGE, title, message, application, application.getJob());
    }

    private void createNotification(
            User recipient,
            User actor,
            NotificationType type,
            String title,
            String message,
            Application application,
            Job job) {
        if (recipient == null || recipient.getId() == null) {
            return;
        }

        Notification notification = new Notification();
        notification.setRecipient(recipient);
        notification.setActor(actor);
        notification.setType(type);
        notification.setTitle(trimToLength(title, 180));
        notification.setMessage(trimToLength(message, 1000));
        notification.setApplication(application);
        notification.setJob(job);
        notification.setIsRead(false);
        notificationRepository.save(notification);
    }

    private String safeName(String value) {
        if (value == null || value.isBlank()) {
            return "A candidate";
        }
        return value.trim();
    }

    private String safeTitle(String value) {
        if (value == null || value.isBlank()) {
            return "this job";
        }
        return value.trim();
    }

    private String trimMessage(String value) {
        if (value == null || value.isBlank()) {
            return "Sent a message";
        }
        String normalized = value.trim().replaceAll("\\s+", " ");
        if (normalized.length() <= 120) {
            return normalized;
        }
        return normalized.substring(0, 117) + "...";
    }

    private String trimToLength(String value, int maxLength) {
        if (value == null) {
            return "";
        }
        String trimmed = value.trim();
        if (trimmed.length() <= maxLength) {
            return trimmed;
        }
        return trimmed.substring(0, maxLength);
    }
}
