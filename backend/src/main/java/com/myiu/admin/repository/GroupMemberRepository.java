package com.myiu.admin.repository;

import com.myiu.admin.entity.GroupMember;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.UUID;

public interface GroupMemberRepository extends JpaRepository<GroupMember, UUID> {

    @Query("""
            SELECT m FROM GroupMember m
            WHERE (:courseId IS NULL OR m.courseId = :courseId)
            AND (:groupId IS NULL OR m.group.id = :groupId)
            AND ('' = :search OR LOWER(m.studentName) LIKE LOWER(CONCAT('%', :search, '%')))
            ORDER BY m.studentName ASC
            """)
    Page<GroupMember> search(@Param("courseId") UUID courseId,
                             @Param("groupId") UUID groupId,
                             @Param("search") String search,
                             Pageable pageable);

    long countByCourseId(UUID courseId);

    long countByGroupId(UUID groupId);
}
