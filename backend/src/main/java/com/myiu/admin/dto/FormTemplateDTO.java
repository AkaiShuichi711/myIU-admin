package com.myiu.admin.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
public class FormTemplateDTO {
    private UUID id;
    private String title;
    private String description;
    private String fileUrl;
    private String fileName;
    private String fileType;
    private String category;
    private int sortOrder;
    @JsonProperty("isActive")
    private boolean isActive;
    private Instant createdAt;
}
