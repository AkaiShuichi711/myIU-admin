package com.myiu.admin.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.*;

@Entity
@Table(
    name = "users",
    indexes = {
        @Index(name = "idx_users_email",     columnList = "email"),
        @Index(name = "idx_users_is_active", columnList = "is_active"),
    }
)
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Column(unique = true, nullable = false, length = 100)
    private String username;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(name = "image_url", columnDefinition = "TEXT")
    private String imageUrl;

    @Column(name = "auth_provider", length = 50)
    @Builder.Default
    private String authProvider = "microsoft";

    @Column(name = "is_active")
    @Builder.Default
    private boolean isActive = true;

    @Column(name = "ms_tenant_id", length = 100)
    private String msTenantId;

    @Column(name = "provisioned_by", length = 255)
    private String provisionedBy;

    @Column(name = "provisioned_at")
    private Instant provisionedAt;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "user_roles", joinColumns = @JoinColumn(name = "user_id"))
    @Column(name = "role")
    @Builder.Default
    private Set<String> roles = new HashSet<>();

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private Instant updatedAt;
}
