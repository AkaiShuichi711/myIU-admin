package com.myiu.admin.repository;

import com.myiu.admin.entity.AdminNotification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface AdminNotificationRepository extends JpaRepository<AdminNotification, UUID> {

    @Query("""
            SELECT n FROM AdminNotification n
            WHERE ('' = :search
                   OR LOWER(n.message) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(n.type) LIKE LOWER(CONCAT('%', :search, '%')))
            AND (:type IS NULL OR n.type = :type)
            ORDER BY n.createdAt DESC
            """)
    Page<AdminNotification> search(@Param("search") String search,
                                   @Param("type") String type,
                                   Pageable pageable);
}
