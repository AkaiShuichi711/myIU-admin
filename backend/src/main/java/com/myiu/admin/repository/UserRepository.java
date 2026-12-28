package com.myiu.admin.repository;

import com.myiu.admin.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);
    boolean existsByEmailIgnoreCase(String email);

    boolean existsByUsername(String username);

    @Query("""
            SELECT DISTINCT u FROM User u
            WHERE ('' = :search
                   OR LOWER(u.name) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(u.username) LIKE LOWER(CONCAT('%', :search, '%')))
            AND (:active IS NULL OR u.isActive = :active)
            AND ('' = :role OR :role MEMBER OF u.roles)
            ORDER BY u.createdAt DESC
            """)
    Page<User> search(@Param("search") String search,
                      @Param("active") Boolean active,
                      @Param("role") String role,
                      Pageable pageable);

    @Query("SELECT u FROM User u WHERE :role MEMBER OF u.roles AND u.isActive = true ORDER BY u.name ASC")
    List<User> findActiveByRole(@Param("role") String role);

    @Query("SELECT COUNT(u) FROM User u WHERE u.isActive = true AND :role MEMBER OF u.roles")
    long countByRole(@Param("role") String role);

    @Query("SELECT u FROM User u ORDER BY u.createdAt DESC")
    List<User> findRecent(Pageable pageable);

    long countByIsActive(boolean isActive);
}
