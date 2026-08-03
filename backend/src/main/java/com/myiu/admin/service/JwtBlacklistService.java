package com.myiu.admin.service;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;

/**
 * In-memory JWT blacklist for token revocation on logout.
 *
 * Entries are lazily expired: when isRevoked() is called for an entry whose
 * expiry has passed, the entry is removed and false is returned. This bounds
 * memory to the number of active (non-expired) revoked tokens, which is
 * typically very small (one per logged-out session).
 */
@Service
public class JwtBlacklistService {

    private final ConcurrentHashMap<String, Instant> revoked = new ConcurrentHashMap<>();

    /**
     * Mark a token as revoked until its natural expiry time.
     *
     * @param jti    the JWT ID claim
     * @param expiry the token's expiration instant
     */
    public void revoke(String jti, Instant expiry) {
        revoked.put(jti, expiry);
    }

    /**
     * Return true if the given jti has been revoked and the token hasn't expired yet.
     * Expired blacklist entries are removed lazily on read.
     */
    public boolean isRevoked(String jti) {
        Instant exp = revoked.get(jti);
        if (exp == null) return false;
        if (Instant.now().isAfter(exp)) {
            revoked.remove(jti);
            return false;
        }
        return true;
    }
}
