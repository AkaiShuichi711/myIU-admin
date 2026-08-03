package com.myiu.admin.controller;

import com.myiu.admin.dto.ApiResponse;
import com.myiu.admin.dto.CommentDTO;
import com.myiu.admin.service.CommentService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/comments")
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<CommentDTO>>> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) UUID postId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(commentService.list(search, postId, page, size)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable UUID id) {
        commentService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }
}
