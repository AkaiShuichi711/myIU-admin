package com.myiu.admin.repository;

import com.myiu.admin.entity.CourseGroup;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface CourseGroupRepository extends JpaRepository<CourseGroup, UUID> {

    @Query("""
            SELECT g FROM CourseGroup g
            WHERE (:courseId IS NULL OR g.course.id = :courseId)
            AND ('' = :search
                 OR LOWER(g.name) LIKE LOWER(CONCAT('%', :search, '%'))
                 OR LOWER(g.lecturerName) LIKE LOWER(CONCAT('%', :search, '%')))
            ORDER BY g.createdAt DESC
            """)
    Page<CourseGroup> search(@Param("courseId") UUID courseId,
                             @Param("search") String search,
                             Pageable pageable);

    List<CourseGroup> findByCourseIdOrderByCreatedAtDesc(UUID courseId);

    long countByCourseId(UUID courseId);
}
