package com.myiu.admin.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.List;
import java.util.UUID;

@Data
public class BroadcastNotificationRequest {
    @NotBlank
    private String message;

    @NotBlank
    private String type;

    private String linkTo;

    /** If null or empty → send to ALL active users */
    private List<UUID> recipientIds;
}
