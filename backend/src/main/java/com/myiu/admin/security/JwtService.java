package com.myiu.admin.security;

import com.myiu.admin.service.JwtBlacklistService;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;

@Service
@Slf4j
@RequiredArgsConstructor
public class JwtService {

    private final JwtBlacklistService blacklistService;

    @Value("${app.jwt.secret}")
    private String secret;

    @Value("${app.jwt.expiration}")
    private long expiration;

    // Built once at startup — never reconstructed on every request.
    // Previously: key() was called on generate(), extractEmail(), and isValid()
    // — each call re-derived the SecretKey from the secret string (expensive HMAC key setup).
    private SecretKey signingKey;

    @PostConstruct
    private void init() {
        byte[] bytes = secret.getBytes(StandardCharsets.UTF_8);
        if (bytes.length < 32) {
            byte[] padded = new byte[32];
            System.arraycopy(bytes, 0, padded, 0, bytes.length);
            signingKey = Keys.hmacShaKeyFor(padded);
        } else {
            signingKey = Keys.hmacShaKeyFor(bytes);
        }
    }

    public String generate(String email) {
        return Jwts.builder()
                .subject(email)
                .claim("jti", UUID.randomUUID().toString())
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + expiration))
                .signWith(signingKey)
                .compact();
    }

    public String extractEmail(String token) {
        return claims(token).getSubject();
    }

    /** Extract the JWT ID claim (used by logout/blacklist). */
    public String extractJti(String token) {
        return claims(token).get("jti", String.class);
    }

    /** Extract token expiry as an Instant (used by logout/blacklist). */
    public Instant extractExpiry(String token) {
        return claims(token).getExpiration().toInstant();
    }

    public boolean isValid(String token) {
        try {
            Claims c = claims(token);
            String jti = c.get("jti", String.class);
            if (jti != null && blacklistService.isRevoked(jti)) {
                log.debug("JWT revoked: jti={}", jti);
                return false;
            }
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            log.debug("Invalid JWT: {}", e.getMessage());
            return false;
        }
    }

    // ── private helpers ──────────────────────────────────────────────────────

    private Claims claims(String token) {
        return Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
