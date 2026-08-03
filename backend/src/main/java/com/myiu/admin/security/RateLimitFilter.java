package com.myiu.admin.security;

import com.github.benmanes.caffeine.cache.Cache;
import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.ConsumptionProbe;
import jakarta.annotation.PostConstruct;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.util.concurrent.TimeUnit;

/**
 * Token-bucket rate limiting (Bucket4j).
 *
 * Each client IP gets N tokens. Each request consumes 1. Tokens refill over time.
 * If the bucket is empty → 429 Too Many Requests.
 *
 * O(1) per request — just an atomic CAS on the bucket counter.
 */
@Component
@Order(1)
@RequiredArgsConstructor
public class RateLimitFilter extends OncePerRequestFilter {

    private final Cache<String, Bucket> rateLimitBuckets;

    // Configurable via env vars — override defaults in application.yml or environment
    @Value("${rate-limit.login.capacity:5}")
    private int loginCapacity;

    @Value("${rate-limit.general.capacity:120}")
    private int generalCapacity;

    // Built once at startup after @Value injection completes
    private Bandwidth loginLimit;
    private Bandwidth generalLimit;

    @PostConstruct
    void initLimits() {
        // N login attempts / minute / IP — brute-force protection
        loginLimit = Bandwidth.builder()
                .capacity(loginCapacity)
                .refillIntervally(loginCapacity, Duration.ofMinutes(1))
                .build();
        // N general API requests / minute / IP — DDoS buffer
        generalLimit = Bandwidth.builder()
                .capacity(generalCapacity)
                .refillGreedy(generalCapacity, Duration.ofMinutes(1))
                .build();
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        String path = request.getRequestURI();
        Bandwidth bandwidth = resolveBandwidth(path);

        if (bandwidth == null) {
            chain.doFilter(request, response);
            return;
        }

        String ip = request.getRemoteAddr();
        String key = ip + ":" + normalizePath(path);
        Bucket bucket = rateLimitBuckets.get(key, k -> Bucket.builder().addLimit(bandwidth).build());
        ConsumptionProbe probe = bucket.tryConsumeAndReturnRemaining(1);

        response.addHeader("X-Rate-Limit-Remaining", String.valueOf(probe.getRemainingTokens()));

        if (probe.isConsumed()) {
            chain.doFilter(request, response);
        } else {
            long retryAfterSeconds = TimeUnit.NANOSECONDS.toSeconds(probe.getNanosToWaitForRefill());
            response.setStatus(429);
            response.setContentType("application/json;charset=UTF-8");
            response.addHeader("Retry-After", String.valueOf(retryAfterSeconds));
            response.getWriter().write(
                    "{\"success\":false,\"message\":\"Too many requests\"}"
            );
        }
    }

    private Bandwidth resolveBandwidth(String path) {
        if (path.equals("/api/auth/login")) {
            return loginLimit;
        }
        if (path.startsWith("/api/")) {
            return generalLimit;
        }
        return null; // actuator, static resources — no limit
    }

    private String normalizePath(String path) {
        // Collapse UUIDs / numeric IDs so each route shares one bucket per IP
        return path.replaceAll("/[0-9a-fA-F-]{8,}", "/{id}");
    }
}
