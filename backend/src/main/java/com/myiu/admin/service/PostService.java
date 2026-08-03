package com.myiu.admin.service;

import com.myiu.admin.dto.PostSummaryDTO;
import com.myiu.admin.entity.Post;
import com.myiu.admin.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepo;

    public Page<PostSummaryDTO> list(String search, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        String s = (search != null && search.isBlank()) ? null : search;
        return postRepo.search(s, pageable).map(this::toDTO);
    }

    public void delete(UUID id) {
        if (!postRepo.existsById(id)) throw new RuntimeException("Post not found: " + id);
        postRepo.deleteById(id);
    }

    public List<PostSummaryDTO> getRecent(int limit) {
        return postRepo.findRecent(PageRequest.of(0, limit))
                .stream().map(this::toDTO).toList();
    }

    private PostSummaryDTO toDTO(Post p) {
        CompletableFuture<Long> likes    = CompletableFuture.supplyAsync(() -> postRepo.countLikes(p.getId()));
        CompletableFuture<Long> comments = CompletableFuture.supplyAsync(() -> postRepo.countComments(p.getId()));
        CompletableFuture.allOf(likes, comments).join();
        return PostSummaryDTO.builder()
                .id(p.getId())
                .creatorId(p.getCreator().getId())
                .creatorName(p.getCreator().getName())
                .creatorEmail(p.getCreator().getEmail())
                .caption(p.getCaption())
                .location(p.getLocation())
                .likeCount(likes.join())
                .commentCount(comments.join())
                .createdAt(p.getCreatedAt())
                .build();
    }
}
