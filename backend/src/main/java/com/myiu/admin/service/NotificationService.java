package com.myiu.admin.service;

import com.myiu.admin.dto.BroadcastNotificationRequest;
import com.myiu.admin.dto.NotificationDTO;
import com.myiu.admin.entity.AdminNotification;
import com.myiu.admin.entity.User;
import com.myiu.admin.repository.AdminNotificationRepository;
import com.myiu.admin.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class NotificationService {

    private final AdminNotificationRepository notifRepo;
    private final UserRepository userRepo;

    public Page<NotificationDTO> list(String search, String type, int page, int size) {
        String s = (search == null || search.isBlank()) ? "" : search;
        String t = (type == null || type.isBlank()) ? null : type;
        return notifRepo.search(s, t, PageRequest.of(page, size)).map(this::toDTO);
    }

    public int broadcast(BroadcastNotificationRequest req) {
        List<User> recipients;
        if (req.getRecipientIds() == null || req.getRecipientIds().isEmpty()) {
            recipients = userRepo.findAll().stream()
                    .filter(User::isActive)
                    .toList();
        } else {
            recipients = userRepo.findAllById(req.getRecipientIds());
        }

        List<AdminNotification> notifications = recipients.stream()
                .map(u -> AdminNotification.builder()
                        .userId(u.getId())
                        .type(req.getType())
                        .actorName("Admin")
                        .message(req.getMessage())
                        .read(false)
                        .linkTo(req.getLinkTo())
                        .build())
                .toList();

        notifRepo.saveAll(notifications);
        return notifications.size();
    }

    private NotificationDTO toDTO(AdminNotification n) {
        return NotificationDTO.builder()
                .id(n.getId())
                .userId(n.getUserId())
                .type(n.getType())
                .actorName(n.getActorName())
                .message(n.getMessage())
                .read(n.isRead())
                .linkTo(n.getLinkTo())
                .createdAt(n.getCreatedAt())
                .build();
    }
}
