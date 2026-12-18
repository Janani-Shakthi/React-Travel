package com.vcation.api.repository;

import com.vcation.api.entity.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken,UUID> {
    Optional<PasswordResetToken> findByTokenHash(String tokenHash);
    void deleteByUser_Id(UUID userId);
    void deleteByTokenHash(String tokenHash);
    void deleteByExpiresAtBefore(Instant cutoff);
}
