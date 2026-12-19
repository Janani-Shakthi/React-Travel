package com.vcation.api.security;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import java.util.UUID;
@Service
public class TokenService {
    private final String secret; private final long tokenHours;
    private final Base64.Encoder encoder=Base64.getUrlEncoder().withoutPadding();
    private final Base64.Decoder decoder=Base64.getUrlDecoder();
    public TokenService(@Value("${vcation.security.token-secret}") String secret,@Value("${vcation.security.token-hours:24}") long tokenHours) {
        if(secret==null || secret.length()<32 || secret.toLowerCase(java.util.Locale.ROOT).contains("replace_with")
                || secret.toLowerCase(java.util.Locale.ROOT).contains("change_me")) {
            throw new IllegalArgumentException("VCATION_TOKEN_SECRET must be a unique secret of at least 32 characters.");
        }
        if(tokenHours<1) throw new IllegalArgumentException("Token lifetime must be at least one hour.");
        this.secret=secret; this.tokenHours=tokenHours;
    }
    public String create(UUID userId) {
        long expires=Instant.now().plusSeconds(tokenHours*3600).getEpochSecond();
        String payload=encoder.encodeToString((userId+":"+expires).getBytes(StandardCharsets.UTF_8));
        return payload+"."+encoder.encodeToString(sign(payload));
    }
    public UUID verifyAndGetUserId(String token) {
        try {
            String[] parts=token.split("\\.",2);
            if(parts.length!=2||!java.security.MessageDigest.isEqual(sign(parts[0]),decoder.decode(parts[1]))) return null;
            String[] values=new String(decoder.decode(parts[0]),StandardCharsets.UTF_8).split(":",2);
            if(values.length!=2||Long.parseLong(values[1])<=Instant.now().getEpochSecond()) return null;
            return UUID.fromString(values[0]);
        } catch(Exception ignored) { return null; }
    }
    private byte[] sign(String value) {
        try { Mac mac=Mac.getInstance("HmacSHA256"); mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8),"HmacSHA256")); return mac.doFinal(value.getBytes(StandardCharsets.UTF_8)); }
        catch(Exception ex) { throw new IllegalStateException("Unable to sign access token",ex); }
    }
}
