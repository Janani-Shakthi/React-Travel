package com.vcation.api.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name="password_reset_tokens", indexes=@Index(name="idx_password_reset_expiry",columnList="expires_at"))
public class PasswordResetToken {
    @Id @GeneratedValue(strategy=GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch=FetchType.LAZY,optional=false)
    @JoinColumn(name="user_id",nullable=false)
    private UserAccount user;

    @Column(nullable=false,unique=true,length=64)
    private String tokenHash;

    @Column(name="expires_at",nullable=false)
    private Instant expiresAt;

    @Column
    private Instant usedAt;

    @Column(nullable=false,updatable=false)
    private Instant createdAt=Instant.now();

    protected PasswordResetToken() {}

    public PasswordResetToken(UserAccount user,String tokenHash,Instant expiresAt) {
        this.user=user;
        this.tokenHash=tokenHash;
        this.expiresAt=expiresAt;
    }

    public UUID getId(){return id;}
    public UserAccount getUser(){return user;}
    public String getTokenHash(){return tokenHash;}
    public Instant getExpiresAt(){return expiresAt;}
    public Instant getUsedAt(){return usedAt;}
    public Instant getCreatedAt(){return createdAt;}
    public boolean isUsableAt(Instant now){return usedAt==null&&expiresAt.isAfter(now);}
    public void markUsed(){usedAt=Instant.now();}
}
