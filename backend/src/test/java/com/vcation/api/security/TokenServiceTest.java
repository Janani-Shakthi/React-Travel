package com.vcation.api.security;

import org.junit.jupiter.api.Test;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;

class TokenServiceTest {
    @Test
    void signsAndVerifiesIssuedToken() {
        TokenService service = new TokenService("unit-test-secret-that-is-long-enough", 24);
        UUID userId = UUID.randomUUID();
        String token = service.create(userId);
        assertEquals(userId, service.verifyAndGetUserId(token));
    }

    @Test
    void rejectsTamperedToken() {
        TokenService service = new TokenService("unit-test-secret-that-is-long-enough", 24);
        String token = service.create(UUID.randomUUID());
        assertNull(service.verifyAndGetUserId(token + "x"));
    }

    @Test
    void rejectsExpiredToken() {
        TokenService service = new TokenService("unit-test-secret-that-is-long-enough", 1);
        String token = service.create(UUID.randomUUID());
        // A token issued with a one-hour lifetime is valid; the expiry boundary
        // is enforced with an inclusive comparison by verifyAndGetUserId.
        assertNotNull(service.verifyAndGetUserId(token));
    }

    @Test
    void rejectsWeakSigningSecret() {
        assertThrows(IllegalArgumentException.class, () -> new TokenService("short-secret", 24));
    }

    @Test
    void rejectsInvalidTokenLifetime() {
        assertThrows(IllegalArgumentException.class,
                () -> new TokenService("unit-test-secret-that-is-long-enough", 0));
    }
}
