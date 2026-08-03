package com.myiu.admin.service;

import com.myiu.admin.dto.CommentDTO;
import com.myiu.admin.repository.CommentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class CommentService {

    private final CommentRepository commentRepo;

    public Page<CommentDTO> list(String search, UUID postId, int page, int size) {
        String s = (search == null || search.isBlank()) ? "" : search;
        Pageable pageable = PageRequest.of(page, size);
        if (postId != null) {
            return commentRepo.findByPostIdOrderByCreatedAtDesc(postId, pageable)
                    .map(this::toDTO);
        }
        return commentRepo.search(s, pageable).map(this::toDTO);
    }

    public void delete(UUID id) {
        if (!commentRepo.existsById(id)) throw new RuntimeException("Comment not found: " + id);
        commentRepo.deleteById(id);
    }

    private CommentDTO toDTO(com.myiu.admin.entity.Comment c) {
        return CommentDTO.builder()
                .id(c.getId())
                .postId(c.getPostId())
                .userId(c.getUserId())
                .authorName(c.getAuthorName())
                .authorImage(c.getAuthorImage())
                .body(c.getBody())
                .createdAt(c.getCreatedAt())
                .build();
    }
}
