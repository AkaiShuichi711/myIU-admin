package com.myiu.admin.controller;

import com.myiu.admin.dto.*;
import com.myiu.admin.security.JwtService;
import com.myiu.admin.service.AuthService;
import com.myiu.admin.service.JwtBlacklistService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;
    private final JwtBlacklistService blacklistService;

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody AuthRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(authService.login(req)));
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            try {
                String jti = jwtService.extractJti(token);
                if (jti != null) {
                    blacklistService.revoke(jti, jwtService.extractExpiry(token));
                }
            } catch (Exception ignored) {
                // Token may be expired or malformed — logout always succeeds
            }
        }
        return ResponseEntity.ok(ApiResponse.ok(null));
    }
}
