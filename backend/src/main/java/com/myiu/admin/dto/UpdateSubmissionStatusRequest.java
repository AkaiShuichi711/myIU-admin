package com.myiu.admin.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UpdateSubmissionStatusRequest {
    @NotBlank
    private String status; // approved | rejected
    private String rejectionReason;
}
