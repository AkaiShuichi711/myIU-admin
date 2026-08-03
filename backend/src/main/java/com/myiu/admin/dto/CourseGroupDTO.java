package com.myiu.admin.dto;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
public class CourseGroupDTO {
    private UUID id;
    private UUID courseId;
    private String courseName;
    private UUID lecturerId;
    private String lecturerName;
    private String name;
    private String description;
    private long memberCount;
    private Instant createdAt;
}
