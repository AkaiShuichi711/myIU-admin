package com.myiu.admin.repository;

import com.myiu.admin.entity.Post;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface PostRepository extends JpaRepository<Post, UUID> {

    @Query("""
            SELECT p FROM Post p JOIN FETCH p.creator u
            WHERE (:search IS NULL OR LOWER(p.caption) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(u.name) LIKE LOWER(CONCAT('%', :search, '%')))
            ORDER BY p.createdAt DESC
            """)
    Page<Post> search(@Param("search") String search, Pageable pageable);

    @Query(value = "SELECT COUNT(*) FROM post_likes WHERE post_id = :postId", nativeQuery = true)
    long countLikes(@Param("postId") UUID postId);

    @Query(value = "SELECT COUNT(*) FROM comments WHERE post_id = :postId", nativeQuery = true)
    long countComments(@Param("postId") UUID postId);

    @Query("SELECT p FROM Post p JOIN FETCH p.creator ORDER BY p.createdAt DESC")
    List<Post> findRecent(Pageable pageable);
}
