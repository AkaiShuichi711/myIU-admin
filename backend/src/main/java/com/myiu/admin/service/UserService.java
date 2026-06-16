package com.myiu.admin.service;

import com.myiu.admin.dto.UpdateUserRequest;
import com.myiu.admin.dto.UserDTO;
import com.myiu.admin.entity.User;
import com.myiu.admin.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepo;

    public Page<UserDTO> list(String search, Boolean active, String role, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        String s = (search != null && search.isBlank()) ? null : search;
        String r = (role != null && role.isBlank()) ? null : role;
        return userRepo.search(s, active, r, pageable).map(this::toDTO);
    }

    public UserDTO getById(UUID id) {
        return toDTO(userRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found: " + id)));
    }

    public UserDTO update(UUID id, UpdateUserRequest req) {
        User user = userRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found: " + id));
        if (req.getName() != null && !req.getName().isBlank()) user.setName(req.getName());
        if (req.getRoles() != null) user.setRoles(req.getRoles());
        if (req.getIsActive() != null) user.setActive(req.getIsActive());
        return toDTO(userRepo.save(user));
    }

    public UserDTO toggleActive(UUID id) {
        User user = userRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found: " + id));
        user.setActive(!user.isActive());
        return toDTO(userRepo.save(user));
    }

    public List<UserDTO> getLecturers() {
        return userRepo.findActiveByRole("lecturer").stream().map(this::toDTO).toList();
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
                .provisionedBy(u.getProvisionedBy())
                .provisionedAt(u.getProvisionedAt())
                .createdAt(u.getCreatedAt())
                .build();
    }
}
