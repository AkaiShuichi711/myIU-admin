package com.myiu.admin.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
public class CourseDTO {
    private UUID id;
    private String name;
    private String code;
    private String semester;
    private String description;
    private String coverColor;
    @JsonProperty("isActive")
    private Boolean isActive;
    private UUID creatorId;
    private String creatorName;
    private long enrolledCount;
    private Instant createdAt;
}
