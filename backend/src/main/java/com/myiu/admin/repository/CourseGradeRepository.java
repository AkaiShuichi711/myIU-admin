package com.myiu.admin.repository;

import com.myiu.admin.entity.CourseGrade;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.UUID;

public interface CourseGradeRepository extends JpaRepository<CourseGrade, UUID> {

    @Query("""
            SELECT g FROM CourseGrade g
            WHERE (:courseId IS NULL OR g.courseId = :courseId)
            AND ('' = :search OR LOWER(g.studentName) LIKE LOWER(CONCAT('%', :search, '%')))
            ORDER BY g.studentName ASC
            """)
    Page<CourseGrade> search(@Param("courseId") UUID courseId,
                             @Param("search") String search,
                             Pageable pageable);

    java.util.Optional<CourseGrade> findByCourseIdAndStudentId(UUID courseId, UUID studentId);
}
