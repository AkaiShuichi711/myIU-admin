package com.myiu.admin.dto;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
public class SupportTicketDTO {
    private UUID id;
    private UUID submitterId;
    private String submitterName;
    private String submitterEmail;
    private String service;
    private String need;
    private String description;
    private String attachmentUrl;
    private String status;
    private String response;
    private String resolvedBy;
    private Instant createdAt;
    private Instant updatedAt;
}
