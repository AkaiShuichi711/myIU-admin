package com.myiu.admin.repository;

import com.myiu.admin.entity.Comment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.UUID;

public interface CommentRepository extends JpaRepository<Comment, UUID> {

    @Query("""
            SELECT c FROM Comment c
            WHERE ('' = :search
                   OR LOWER(c.body) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(c.authorName) LIKE LOWER(CONCAT('%', :search, '%')))
            ORDER BY c.createdAt DESC
            """)
    Page<Comment> search(@Param("search") String search, Pageable pageable);

    Page<Comment> findByPostIdOrderByCreatedAtDesc(UUID postId, Pageable pageable);

    long countByPostId(UUID postId);
}
