package com.myiu.admin.repository;

import com.myiu.admin.entity.LoginSession;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface LoginSessionRepository extends JpaRepository<LoginSession, UUID> {

    List<LoginSession> findByUserIdOrderByLastActiveDesc(UUID userId);

    Page<LoginSession> findByRevokedFalseOrderByLastActiveDesc(Pageable pageable);

    Page<LoginSession> findAllByOrderByLastActiveDesc(Pageable pageable);

    @Modifying
    @Query("UPDATE LoginSession s SET s.revoked = true WHERE s.id = :id")
    void revokeById(@Param("id") UUID id);

    long countByRevokedFalse();
}
