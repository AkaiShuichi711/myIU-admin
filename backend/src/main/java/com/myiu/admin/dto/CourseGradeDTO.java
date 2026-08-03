package com.myiu.admin.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Data
@Builder
public class CourseGradeDTO {
    private UUID id;
    private UUID courseId;
    private String courseName;
    private UUID studentId;
    private String studentName;
    private BigDecimal quiz;
    private BigDecimal exercise;
    private BigDecimal lab;
    private BigDecimal midterm;
    private BigDecimal project;
    private BigDecimal finalScore;
    private Instant updatedAt;
}
