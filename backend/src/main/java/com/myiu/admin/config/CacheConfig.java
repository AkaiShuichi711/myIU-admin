package com.myiu.admin.config;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import io.github.bucket4j.Bucket;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.caffeine.CaffeineCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Duration;
import java.util.List;

/**
 * Caffeine L1 in-process cache.
 *
 * Cache strategy (used by Google, Twitter, Meta):
 *   - Hot read data that changes infrequently goes in cache.
 *   - TTL keeps stale data bounded; explicit @CacheEvict on writes
 *     ensures reads are immediately consistent after mutations.
 *
 * Cache names — single source of truth:
 */
@Configuration
@EnableCaching
public class CacheConfig {

    // All cache names declared here — prevents magic strings scattered across services
    public static final String CACHE_LECTURERS    = "lecturers";
    public static final String CACHE_COURSE_BY_ID = "course-by-id";
    public static final String CACHE_USER_BY_ID   = "user-by-id";

    /**
     * Caffeine cache backing the Bucket4j rate-limit buckets.
     * Entries expire 10 minutes after last access — idle IPs are evicted automatically.
     */
    @Bean
    public Cache<String, Bucket> rateLimitBuckets() {
        return Caffeine.newBuilder()
                .expireAfterAccess(Duration.ofMinutes(10))
                .maximumSize(10_000)
                .build();
    }

    @Bean
    public CacheManager cacheManager() {
        CaffeineCacheManager manager = new CaffeineCacheManager();
        manager.setCacheNames(List.of(
                CACHE_LECTURERS,
                CACHE_COURSE_BY_ID,
                CACHE_USER_BY_ID
        ));
        manager.setCaffeine(Caffeine.newBuilder()
                .maximumSize(1000)
                .expireAfterWrite(Duration.ofMinutes(5))
                .recordStats());   // cache hit rate visible via Actuator /caches
        return manager;
    }
}
