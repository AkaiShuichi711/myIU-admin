package com.myiu.admin.controller;

import com.myiu.admin.dto.ApiResponse;
import com.myiu.admin.dto.SupportTicketDTO;
import com.myiu.admin.dto.UpdateSupportStatusRequest;
import com.myiu.admin.service.SupportService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/support")
@RequiredArgsConstructor
public class SupportController {

    private final SupportService supportService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<SupportTicketDTO>>> list(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(supportService.list(status, search, page, size)));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<ApiResponse<SupportTicketDTO>> updateStatus(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateSupportStatusRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(supportService.updateStatus(id, req)));
    }
}
