package com.myiu.admin.dto;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
public class NotificationDTO {
    private UUID id;
    private UUID userId;
    private String type;
    private String actorName;
    private String message;
    private boolean read;
    private String linkTo;
    private Instant createdAt;
}
