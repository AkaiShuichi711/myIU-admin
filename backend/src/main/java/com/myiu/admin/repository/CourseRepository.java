package com.myiu.admin.repository;

import com.myiu.admin.entity.Course;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.UUID;

public interface CourseRepository extends JpaRepository<Course, UUID> {

    @Query("""
            SELECT c FROM Course c
            WHERE ('' = :search OR LOWER(c.name) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(c.code) LIKE LOWER(CONCAT('%', :search, '%')))
            AND (:active IS NULL OR c.isActive = :active)
            ORDER BY c.createdAt DESC
            """)
    Page<Course> search(@Param("search") String search,
                        @Param("active") Boolean active,
                        Pageable pageable);

    @Query(value = "SELECT COUNT(*) FROM course_enrollments WHERE course_id = :courseId", nativeQuery = true)
    long countEnrolled(@Param("courseId") UUID courseId);

    long countByIsActive(boolean isActive);
}
