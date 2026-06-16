package com.myiu.admin.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class ProvisionResultDTO {
    private int created;
    private int reactivated;
    private int deactivated;
    private List<String> errors;
}
