package com.myiu.admin.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

@Data
public class AddMemberRequest {
    @NotNull
    private UUID groupId;
    @NotNull
    private UUID courseId;
    @NotNull
    private UUID studentId;
    private String studentName;
}
