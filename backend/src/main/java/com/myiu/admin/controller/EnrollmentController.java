package com.myiu.admin.controller;

import com.myiu.admin.dto.*;
import com.myiu.admin.service.EnrollmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/enrollments")
@RequiredArgsConstructor
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    // ── Groups ────────────────────────────────────────────────────────────────

    @GetMapping("/groups")
    public ResponseEntity<ApiResponse<Page<CourseGroupDTO>>> listGroups(
            @RequestParam(required = false) UUID courseId,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(enrollmentService.listGroups(courseId, search, page, size)));
    }

    @PostMapping("/groups")
    public ResponseEntity<ApiResponse<CourseGroupDTO>> createGroup(@Valid @RequestBody SaveGroupRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(enrollmentService.createGroup(req)));
    }

    @PutMapping("/groups/{id}")
    public ResponseEntity<ApiResponse<CourseGroupDTO>> updateGroup(
            @PathVariable UUID id,
            @Valid @RequestBody SaveGroupRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(enrollmentService.updateGroup(id, req)));
    }

    @DeleteMapping("/groups/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteGroup(@PathVariable UUID id) {
        enrollmentService.deleteGroup(id);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    // ── Members ───────────────────────────────────────────────────────────────

    @GetMapping("/members")
    public ResponseEntity<ApiResponse<Page<GroupMemberDTO>>> listMembers(
            @RequestParam(required = false) UUID courseId,
            @RequestParam(required = false) UUID groupId,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(enrollmentService.listMembers(courseId, groupId, search, page, size)));
    }

    @PostMapping("/members")
    public ResponseEntity<ApiResponse<GroupMemberDTO>> addMember(@Valid @RequestBody AddMemberRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(enrollmentService.addMember(req)));
    }

    @DeleteMapping("/members/{id}")
    public ResponseEntity<ApiResponse<Void>> removeMember(@PathVariable UUID id) {
        enrollmentService.removeMember(id);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }
}
