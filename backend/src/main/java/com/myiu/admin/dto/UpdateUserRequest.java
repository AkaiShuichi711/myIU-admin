package com.myiu.admin.dto;

import lombok.Data;

import java.util.Set;

@Data
public class UpdateUserRequest {
    private String name;
    private Set<String> roles;
    private Boolean isActive;
}
