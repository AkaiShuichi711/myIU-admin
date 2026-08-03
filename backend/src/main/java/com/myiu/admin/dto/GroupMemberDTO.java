package com.myiu.admin.dto;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
public class GroupMemberDTO {
    private UUID id;
    private UUID groupId;
    private String groupName;
    private UUID courseId;
    private String courseName;
    private UUID studentId;
    private String studentName;
    private Instant createdAt;
}
