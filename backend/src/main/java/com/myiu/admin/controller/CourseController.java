package com.myiu.admin.controller;

import com.myiu.admin.dto.*;
import com.myiu.admin.service.CourseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/courses")
@RequiredArgsConstructor
public class CourseController {

    private final CourseService courseService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<CourseDTO>>> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean active,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(courseService.list(search, active, page, size)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CourseDTO>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(courseService.getById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<CourseDTO>> create(@Valid @RequestBody SaveCourseRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(courseService.create(req)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<CourseDTO>> update(@PathVariable UUID id,
                                                         @Valid @RequestBody SaveCourseRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(courseService.update(id, req)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable UUID id) {
        courseService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    @PutMapping("/{id}/toggle-active")
    public ResponseEntity<ApiResponse<CourseDTO>> toggleActive(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(courseService.toggleActive(id)));
    }
}
