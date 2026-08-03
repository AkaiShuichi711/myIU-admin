package com.myiu.admin.repository;

import com.myiu.admin.entity.FormTemplate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.UUID;

public interface FormTemplateRepository extends JpaRepository<FormTemplate, UUID> {

    @Query("""
            SELECT t FROM FormTemplate t
            WHERE ('' = :search
                   OR LOWER(t.title) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(t.category) LIKE LOWER(CONCAT('%', :search, '%')))
            AND (:active IS NULL OR t.isActive = :active)
            ORDER BY t.sortOrder ASC, t.createdAt DESC
            """)
    Page<FormTemplate> search(@Param("search") String search,
                              @Param("active") Boolean active,
                              Pageable pageable);
}
