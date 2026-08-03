package com.myiu.admin.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

@Data
public class UpsertGradeRequest {
    @NotNull
    private UUID courseId;
    @NotNull
    private UUID studentId;
    private String studentName;
    @Min(0) private Double quiz;
    @Min(0) private Double exercise;
    @Min(0) private Double lab;
    @Min(0) private Double midterm;
    @Min(0) private Double project;
    @Min(0) private Double finalScore;
}
