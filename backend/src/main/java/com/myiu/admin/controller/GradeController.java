package com.myiu.admin.controller;

import com.myiu.admin.dto.ApiResponse;
import com.myiu.admin.dto.CourseGradeDTO;
import com.myiu.admin.dto.UpsertGradeRequest;
import com.myiu.admin.service.GradeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/grades")
@RequiredArgsConstructor
public class GradeController {

    private final GradeService gradeService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<CourseGradeDTO>>> list(
            @RequestParam(required = false) UUID courseId,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(gradeService.list(courseId, search, page, size)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<CourseGradeDTO>> upsert(@Valid @RequestBody UpsertGradeRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(gradeService.upsert(req)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<CourseGradeDTO>> update(
            @PathVariable UUID id,
            @Valid @RequestBody UpsertGradeRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(gradeService.update(id, req)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable UUID id) {
        gradeService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }
}
