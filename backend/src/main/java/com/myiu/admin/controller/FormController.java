package com.myiu.admin.controller;

import com.myiu.admin.dto.*;
import com.myiu.admin.service.FormService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

import java.util.UUID;

@RestController
@RequestMapping("/api/forms")
@RequiredArgsConstructor
public class FormController {

    private final FormService formService;

    // ─── Templates ─────────────────────────────────────────────────────────

    @GetMapping("/templates")
    public ResponseEntity<ApiResponse<Page<FormTemplateDTO>>> listTemplates(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean active,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(formService.listTemplates(search, active, page, size)));
    }

    @PostMapping("/templates")
    public ResponseEntity<ApiResponse<FormTemplateDTO>> createTemplate(
            @Valid @RequestBody SaveFormTemplateRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(formService.createTemplate(req)));
    }

    @PutMapping("/templates/{id}")
    public ResponseEntity<ApiResponse<FormTemplateDTO>> updateTemplate(
            @PathVariable UUID id,
            @Valid @RequestBody SaveFormTemplateRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(formService.updateTemplate(id, req)));
    }

    @DeleteMapping("/templates/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteTemplate(@PathVariable UUID id) {
        formService.deleteTemplate(id);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    @PutMapping("/templates/{id}/toggle-active")
    public ResponseEntity<ApiResponse<FormTemplateDTO>> toggleTemplate(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(formService.toggleTemplate(id)));
    }

    // ─── Submissions ───────────────────────────────────────────────────────

    @GetMapping("/submissions")
    public ResponseEntity<ApiResponse<Page<FormSubmissionDTO>>> listSubmissions(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(formService.listSubmissions(search, status, page, size)));
    }

    @PutMapping("/submissions/{id}/status")
    public ResponseEntity<ApiResponse<FormSubmissionDTO>> updateStatus(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateSubmissionStatusRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(
                formService.updateSubmissionStatus(id, req.getStatus(), req.getRejectionReason())));
    }
}
