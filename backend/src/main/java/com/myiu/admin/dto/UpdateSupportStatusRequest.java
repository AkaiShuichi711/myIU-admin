package com.myiu.admin.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UpdateSupportStatusRequest {
    @NotBlank
    private String status;
    private String response;
    private String resolvedBy;
}
