package com.vcation.api.security;

import org.junit.jupiter.api.Test;
import java.util.UUID;
import java.util.Base64;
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
    void rejectsExpiredToken() throws Exception {
        String secret = "unit-test-secret-that-is-long-enough";
        TokenService service = new TokenService(secret, 24);
        UUID userId = UUID.randomUUID();
        String expiredPayload = Base64.getUrlEncoder().withoutPadding().encodeToString(
                (userId + ":" + (java.time.Instant.now().getEpochSecond() - 1)).getBytes(java.nio.charset.StandardCharsets.UTF_8));
        javax.crypto.Mac mac = javax.crypto.Mac.getInstance("HmacSHA256");
        mac.init(new javax.crypto.spec.SecretKeySpec(secret.getBytes(java.nio.charset.StandardCharsets.UTF_8), "HmacSHA256"));
        String signature = Base64.getUrlEncoder().withoutPadding().encodeToString(
                mac.doFinal(expiredPayload.getBytes(java.nio.charset.StandardCharsets.UTF_8)));

        assertNull(service.verifyAndGetUserId(expiredPayload + "." + signature));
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
