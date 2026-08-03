package com.myiu.admin.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class SaveFormTemplateRequest {
    @NotBlank
    private String title;
    private String description;
    private String fileUrl;
    private String fileName;
    private String fileType;
    private String category;
    private Integer sortOrder;
}
