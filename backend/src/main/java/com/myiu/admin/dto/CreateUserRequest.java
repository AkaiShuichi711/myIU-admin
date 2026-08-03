package com.myiu.admin.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.Set;

@Data
public class CreateUserRequest {
    @NotBlank @Email
    private String email;
    @NotBlank
    private String name;
    private String role;        // singular key — sent by bulk modal
    private Set<String> roles;  // array key  — sent by single modal
}