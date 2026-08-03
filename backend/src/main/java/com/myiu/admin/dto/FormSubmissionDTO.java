package com.myiu.admin.dto;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
public class FormSubmissionDTO {
    private UUID id;
    private UUID submitterId;
    private String submitterName;
    private String submitterEmail;
    private UUID formTemplateId;
    private String formTitle;
    private String uploadedFileUrl;
    private String approverEmail;
    private String approverName;
    private String status;
    private String rejectionReason;
    private Instant createdAt;
}
