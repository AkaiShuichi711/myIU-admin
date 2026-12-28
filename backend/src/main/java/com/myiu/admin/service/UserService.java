package com.myiu.admin.service;

import com.myiu.admin.config.CacheConfig;
import com.myiu.admin.dto.CreateUserRequest;
import com.myiu.admin.dto.UpdateUserRequest;
import com.myiu.admin.dto.UserDTO;
import com.myiu.admin.entity.User;
import com.myiu.admin.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepo;

    public Page<UserDTO> list(String search, Boolean active, String role, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        String s = (search == null || search.isBlank()) ? "" : search;
        String r = (role == null || role.isBlank()) ? "" : role;
        return userRepo.search(s, active, r, pageable).map(this::toDTO);
    }

    @Cacheable(value = CacheConfig.CACHE_USER_BY_ID, key = "#id")
    public UserDTO getById(UUID id) {
        return toDTO(userRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found: " + id)));
    }

    @Cacheable(CacheConfig.CACHE_LECTURERS)
    public List<UserDTO> getLecturers() {
        return userRepo.findActiveByRole("lecturer").stream().map(this::toDTO).toList();
    }

    @CacheEvict(value = CacheConfig.CACHE_LECTURERS, allEntries = true)
    public UserDTO create(CreateUserRequest req) {
        String email = req.getEmail() == null ? "" : req.getEmail().toLowerCase().trim();
        if (email.isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email is required");
        if (userRepo.existsByEmailIgnoreCase(email))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered: " + email);

        // Normalize roles — single modal sends `roles[]`, bulk modal sends `role` string
        Set<String> finalRoles;
        if (req.getRoles() != null && !req.getRoles().isEmpty()) {
            finalRoles = req.getRoles();
        } else if (req.getRole() != null && !req.getRole().isBlank()) {
            finalRoles = Set.of(req.getRole());
        } else {
            finalRoles = Set.of("student");
        }

        // Derive unique username from email local-part
        String base = email.split("@")[0].replaceAll("[^a-zA-Z0-9._-]", "");
        String username = base;
        int suffix = 1;
        while (userRepo.existsByUsername(username)) {
            username = base + suffix++;
        }

        User user = User.builder()
                .email(email)
                .name(req.getName() != null && !req.getName().isBlank() ? req.getName() : username)
                .username(username)
                .roles(finalRoles)
                .authProvider("local")
                .isActive(true)
                .provisionedBy("admin-panel")
                .provisionedAt(Instant.now())
                .build();

        return toDTO(userRepo.save(user));
    }

    @Caching(evict = {
        @CacheEvict(value = CacheConfig.CACHE_USER_BY_ID, key  = "#id"),
        @CacheEvict(value = CacheConfig.CACHE_LECTURERS,  allEntries = true),
    })
    public UserDTO update(UUID id, UpdateUserRequest req) {
        User user = userRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found: " + id));
        if (req.getName() != null && !req.getName().isBlank()) user.setName(req.getName());
        if (req.getRoles() != null) user.setRoles(req.getRoles());
        if (req.getIsActive() != null) user.setActive(req.getIsActive());
        return toDTO(userRepo.save(user));
    }

    @Caching(evict = {
        @CacheEvict(value = CacheConfig.CACHE_USER_BY_ID, key  = "#id"),
        @CacheEvict(value = CacheConfig.CACHE_LECTURERS,  allEntries = true),
    })
    public UserDTO toggleActive(UUID id) {
        User user = userRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found: " + id));
        user.setActive(!user.isActive());
        return toDTO(userRepo.save(user));
    }

    @Caching(evict = {
        @CacheEvict(value = CacheConfig.CACHE_USER_BY_ID, key  = "#id"),
        @CacheEvict(value = CacheConfig.CACHE_LECTURERS,  allEntries = true),
    })
    public void delete(UUID id) {
        if (!userRepo.existsById(id)) throw new RuntimeException("User not found: " + id);
        userRepo.deleteById(id);
    }

    public UserDTO toDTO(User u) {
        return UserDTO.builder()
                .id(u.getId())
                .name(u.getName())
                .username(u.getUsername())
                .email(u.getEmail())
                .imageUrl(u.getImageUrl())
                .authProvider(u.getAuthProvider())
                .isActive(u.isActive())
                .roles(u.getRoles())
                .createdAt(u.getCreatedAt())
                .build();
    }
}