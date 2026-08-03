package com.myiu.admin.repository;

import com.myiu.admin.entity.FormSubmission;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.UUID;

public interface FormSubmissionRepository extends JpaRepository<FormSubmission, UUID> {

    @Query("""
            SELECT s FROM FormSubmission s
            WHERE ('' = :search
                   OR LOWER(s.submitterName) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(s.submitterEmail) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(s.formTitle) LIKE LOWER(CONCAT('%', :search, '%')))
            AND (:status IS NULL OR s.status = :status)
            ORDER BY s.createdAt DESC
            """)
    Page<FormSubmission> search(@Param("search") String search,
                                @Param("status") String status,
                                Pageable pageable);

    long countByStatus(String status);
}
