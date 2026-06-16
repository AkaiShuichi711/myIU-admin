package com.myiu.admin.service;

import com.myiu.admin.dto.AuthRequest;
import com.myiu.admin.dto.AuthResponse;
import com.myiu.admin.entity.AdminUser;
import com.myiu.admin.repository.AdminUserRepository;
import com.myiu.admin.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AdminUserRepository adminUserRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthResponse login(AuthRequest req) {
        AdminUser admin = adminUserRepo.findByEmail(req.getEmail())
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));

        if (!admin.isActive()) {
            throw new BadCredentialsException("Account is disabled");
        }

        if (!passwordEncoder.matches(req.getPassword(), admin.getPassword())) {
            throw new BadCredentialsException("Invalid credentials");
        }

        String token = jwtService.generate(admin.getEmail());
        return new AuthResponse(token, admin.getName(), admin.getEmail());
    }
}
