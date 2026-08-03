package com.myiu.admin.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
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
    @JsonProperty("isActive")
    private Boolean isActive;
    private Set<String> roles;
    private Instant createdAt;
}
