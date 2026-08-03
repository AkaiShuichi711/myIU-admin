package com.myiu.admin.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

@Data
public class SaveGroupRequest {
    @NotNull
    private UUID courseId;
    private UUID lecturerId;
    private String lecturerName;
    @NotBlank
    private String name;
    private String description;
}
