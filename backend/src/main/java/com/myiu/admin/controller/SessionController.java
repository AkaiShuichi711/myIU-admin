package com.myiu.admin.controller;

import com.myiu.admin.dto.ApiResponse;
import com.myiu.admin.entity.LoginSession;
import com.myiu.admin.entity.User;
import com.myiu.admin.repository.LoginSessionRepository;
import com.myiu.admin.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/sessions")
@RequiredArgsConstructor
public class SessionController {

    private final LoginSessionRepository sessionRepo;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<SessionDetailDTO>>> listAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size,
            @RequestParam(defaultValue = "false") boolean showRevoked) {

        PageRequest pageable = PageRequest.of(page, size, Sort.by("lastActive").descending());

        Page<LoginSession> sessions = showRevoked
                ? sessionRepo.findAllByOrderByLastActiveDesc(pageable)
                : sessionRepo.findByRevokedFalseOrderByLastActiveDesc(pageable);

        Page<SessionDetailDTO> dtos = sessions.map(s -> {
            User user = userRepository.findById(s.getUserId()).orElse(null);
            return SessionDetailDTO.from(s, user);
        });

        return ResponseEntity.ok(ApiResponse.ok(dtos));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<SessionDetailDTO>>> getUserSessions(@PathVariable UUID userId) {
        User user = userRepository.findById(userId).orElse(null);
        List<LoginSession> sessions = sessionRepo.findByUserIdOrderByLastActiveDesc(userId);
        List<SessionDetailDTO> dtos = sessions.stream()
                .map(s -> SessionDetailDTO.from(s, user))
                .toList();
        return ResponseEntity.ok(ApiResponse.ok(dtos));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> revoke(@PathVariable UUID id) {
        sessionRepo.revokeById(id);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<StatsDTO>> stats() {
        long active = sessionRepo.countByRevokedFalse();
        long total = sessionRepo.count();
        return ResponseEntity.ok(ApiResponse.ok(new StatsDTO(active, total)));
    }

    public record SessionDetailDTO(
            String id,
            String userId,
            String userName,
            String userEmail,
            String ipAddress,
            String country,
            String city,
            String countryCode,
            String province,
            String district,
            String ward,
            String browser,
            String browserVersion,
            String os,
            String deviceType,
            boolean revoked,
            String createdAt,
            String lastActive
    ) {
        public static SessionDetailDTO from(LoginSession s, User user) {
            return new SessionDetailDTO(
                    s.getId().toString(),
                    s.getUserId().toString(),
                    user != null ? user.getName() : null,
                    user != null ? user.getEmail() : null,
                    s.getIpAddress(),
                    s.getCountry(),
                    s.getCity(),
                    s.getCountryCode(),
                    s.getProvince(),
                    s.getDistrict(),
                    s.getWard(),
                    s.getBrowser(),
                    s.getBrowserVersion(),
                    s.getOs(),
                    s.getDeviceType(),
                    s.isRevoked(),
                    s.getCreatedAt() != null ? s.getCreatedAt().toString() : null,
                    s.getLastActive() != null ? s.getLastActive().toString() : null
            );
        }
    }

    public record StatsDTO(long activeSessions, long totalSessions) {}
}
