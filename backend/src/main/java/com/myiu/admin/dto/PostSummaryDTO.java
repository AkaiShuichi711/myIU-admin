package com.myiu.admin.dto;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
public class PostSummaryDTO {
    private UUID id;
    private UUID creatorId;
    private String creatorName;
    private String creatorEmail;
    private String caption;
    private String location;
    private long likeCount;
    private long commentCount;
    private Instant createdAt;
}
