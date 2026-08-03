package com.myiu.admin.controller;

import com.myiu.admin.dto.*;
import com.myiu.admin.service.NotificationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<NotificationDTO>>> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String type,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(notificationService.list(search, type, page, size)));
    }

    @PostMapping("/broadcast")
    public ResponseEntity<ApiResponse<Map<String, Integer>>> broadcast(
            @Valid @RequestBody BroadcastNotificationRequest req) {
        int sent = notificationService.broadcast(req);
        return ResponseEntity.ok(ApiResponse.ok(Map.of("sent", sent)));
    }
}
