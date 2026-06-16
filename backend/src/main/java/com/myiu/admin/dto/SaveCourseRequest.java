package com.myiu.admin.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.UUID;

@Data
public class SaveCourseRequest {
    @NotBlank
    private String name;
    @NotBlank
    private String code;
    private String semester;
    private String description;
    private String coverColor;
    private UUID creatorId;
}
