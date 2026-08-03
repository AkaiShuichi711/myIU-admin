package com.myiu.admin.dto;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
public class CommentDTO {
    private UUID id;
    private UUID postId;
    private UUID userId;
    private String authorName;
    private String authorImage;
    private String body;
    private Instant createdAt;
}
