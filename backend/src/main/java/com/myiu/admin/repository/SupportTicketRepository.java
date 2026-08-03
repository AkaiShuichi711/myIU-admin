package com.myiu.admin.repository;

import com.myiu.admin.entity.SupportTicket;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.UUID;

public interface SupportTicketRepository extends JpaRepository<SupportTicket, UUID> {

    @Query("""
            SELECT t FROM SupportTicket t
            WHERE (:status IS NULL OR t.status = :status)
            AND ('' = :search
                 OR LOWER(t.submitterName) LIKE LOWER(CONCAT('%', :search, '%'))
                 OR LOWER(t.submitterEmail) LIKE LOWER(CONCAT('%', :search, '%'))
                 OR LOWER(t.service) LIKE LOWER(CONCAT('%', :search, '%'))
                 OR LOWER(t.description) LIKE LOWER(CONCAT('%', :search, '%')))
            ORDER BY t.createdAt DESC
            """)
    Page<SupportTicket> search(@Param("status") String status,
                               @Param("search") String search,
                               Pageable pageable);

    long countByStatus(String status);
}
