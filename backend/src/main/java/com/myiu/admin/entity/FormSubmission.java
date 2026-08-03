package com.myiu.admin.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
    name = "form_submissions",
    indexes = {
        @Index(name = "idx_fsub_status",       columnList = "status"),
        @Index(name = "idx_fsub_submitter_id", columnList = "submitter_id"),
        @Index(name = "idx_fsub_created_at",   columnList = "created_at"),
    }
)
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class FormSubmission {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "submitter_id")
    private UUID submitterId;

    @Column(name = "submitter_name", length = 255)
    private String submitterName;

    @Column(name = "submitter_email", length = 255)
    private String submitterEmail;

    @Column(name = "form_template_id")
    private UUID formTemplateId;

    @Column(name = "form_title", length = 500)
    private String formTitle;

    @Column(name = "uploaded_file_url", columnDefinition = "TEXT")
    private String uploadedFileUrl;

    @Column(name = "approver_email", length = 255)
    private String approverEmail;

    @Column(name = "approver_name", length = 255)
    private String approverName;

    @Column(length = 20)
    @Builder.Default
    private String status = "pending";

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private Instant updatedAt;
}
