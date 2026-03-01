package com.sabkonaukri.controller;

import com.sabkonaukri.domain.entity.Application;
import com.sabkonaukri.domain.entity.ChatMessage;
import com.sabkonaukri.domain.entity.User;
import com.sabkonaukri.domain.enums.Role;
import com.sabkonaukri.dto.request.ChatMessageRequest;
import com.sabkonaukri.dto.response.ChatThreadResponse;
import com.sabkonaukri.repository.ApplicationRepository;
import com.sabkonaukri.repository.ChatMessageRepository;
import com.sabkonaukri.repository.UserRepository;
import com.sabkonaukri.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/chats")
public class ChatController {

    private final ChatMessageRepository chatMessageRepository;
    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public ChatController(
            ChatMessageRepository chatMessageRepository,
            ApplicationRepository applicationRepository,
            UserRepository userRepository,
            NotificationService notificationService) {
        this.chatMessageRepository = chatMessageRepository;
        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @GetMapping("/applications/{applicationId}")
    public ResponseEntity<?> getChatThread(
            @PathVariable Long applicationId,
            @AuthenticationPrincipal UserDetails userDetails) {
        User currentUser = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        Application application = applicationRepository.findForChatById(applicationId).orElse(null);

        if (application == null) {
            return ResponseEntity.status(404).body("Application not found.");
        }
        if (!canAccessChat(currentUser, application)) {
            return ResponseEntity.status(403).body("You are not allowed to access this chat.");
        }

        List<ChatMessage> messages = chatMessageRepository.findDetailedByApplicationIdOrderByCreatedAtAsc(applicationId);
        ChatThreadResponse response = buildThreadResponse(application, messages, currentUser.getId());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/applications/{applicationId}/messages")
    public ResponseEntity<?> sendMessage(
            @PathVariable Long applicationId,
            @RequestBody ChatMessageRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        User currentUser = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        Application application = applicationRepository.findForChatById(applicationId).orElse(null);

        if (application == null) {
            return ResponseEntity.status(404).body("Application not found.");
        }
        if (!canAccessChat(currentUser, application)) {
            return ResponseEntity.status(403).body("You are not allowed to send messages in this chat.");
        }

        String messageText = trimToNull(request == null ? null : request.getMessage());
        if (messageText == null) {
            return ResponseEntity.badRequest().body("Message cannot be empty.");
        }
        if (messageText.length() > 2000) {
            return ResponseEntity.badRequest().body("Message is too long. Keep it under 2000 characters.");
        }

        ChatMessage message = new ChatMessage();
        message.setApplication(application);
        message.setSender(currentUser);
        message.setMessage(messageText);

        ChatMessage saved = chatMessageRepository.save(message);
        notificationService.notifyNewChatMessage(application, currentUser, messageText);
        return ResponseEntity.ok(toMessageItem(saved, currentUser.getId()));
    }

    private boolean canAccessChat(User currentUser, Application application) {
        if (currentUser.getRole() == Role.CANDIDATE
                && application.getCandidate() != null
                && application.getCandidate().getId().equals(currentUser.getId())) {
            return true;
        }

        return currentUser.getRole() == Role.RECRUITER
                && application.getJob() != null
                && application.getJob().getPostedBy() != null
                && application.getJob().getPostedBy().getId().equals(currentUser.getId());
    }

    private ChatThreadResponse buildThreadResponse(Application application, List<ChatMessage> messages, Long currentUserId) {
        ChatThreadResponse response = new ChatThreadResponse();
        response.setApplicationId(application.getId());
        response.setJobId(application.getJob() != null ? application.getJob().getId() : null);
        response.setJobTitle(application.getJob() != null ? application.getJob().getTitle() : null);
        response.setCompanyName(application.getJob() != null && application.getJob().getCompany() != null
                ? application.getJob().getCompany().getName()
                : null);
        response.setCandidateId(application.getCandidate() != null ? application.getCandidate().getId() : null);
        response.setCandidateName(application.getCandidate() != null ? application.getCandidate().getFullName() : null);
        response.setRecruiterId(application.getJob() != null && application.getJob().getPostedBy() != null
                ? application.getJob().getPostedBy().getId()
                : null);
        response.setRecruiterName(application.getJob() != null && application.getJob().getPostedBy() != null
                ? application.getJob().getPostedBy().getFullName()
                : null);
        response.setMessages(messages.stream().map(msg -> toMessageItem(msg, currentUserId)).toList());
        return response;
    }

    private ChatThreadResponse.MessageItem toMessageItem(ChatMessage message, Long currentUserId) {
        ChatThreadResponse.MessageItem item = new ChatThreadResponse.MessageItem();
        item.setId(message.getId());
        item.setMessage(message.getMessage());
        item.setCreatedAt(message.getCreatedAt());

        User sender = message.getSender();
        if (sender != null) {
            item.setSenderId(sender.getId());
            item.setSenderName(sender.getFullName());
            item.setSenderRole(sender.getRole() == null ? null : sender.getRole().name());
            item.setMine(sender.getId() != null && sender.getId().equals(currentUserId));
        }

        return item;
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
