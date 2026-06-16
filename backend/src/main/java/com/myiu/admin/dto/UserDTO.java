package com.myiu.admin.dto;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.util.Set;
import java.util.UUID;

@Data
@Builder
public class UserDTO {
    private UUID id;
    private String name;
    private String username;
    private String email;
    private String imageUrl;
    private String authProvider;
    private boolean isActive;
    private Set<String> roles;
    private String provisionedBy;
    private Instant provisionedAt;
    private Instant createdAt;
}
