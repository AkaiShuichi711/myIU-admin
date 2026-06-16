package com.myiu.admin.controller;

import com.myiu.admin.dto.*;
import com.myiu.admin.service.ProvisionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/provision")
@RequiredArgsConstructor
public class ProvisionController {

    private final ProvisionService provisionService;

    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<ProvisionResultDTO>> upload(
            @RequestParam("file") MultipartFile file) throws Exception {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("File is empty"));
        }
        return ResponseEntity.ok(ApiResponse.ok(provisionService.upload(file)));
    }
}
