package com.vcation.api.service;

import com.vcation.api.entity.PasswordResetToken;
import com.vcation.api.repository.PasswordResetTokenRepository;
import com.vcation.api.repository.UserRepository;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class PasswordResetService {
    private static final Logger log=LoggerFactory.getLogger(PasswordResetService.class);
    private final UserRepository users;
    private final PasswordResetTokenRepository resetTokens;
    private final PasswordEncoder passwords;
    private final ObjectProvider<JavaMailSender> mailSenders;
    private final boolean mailEnabled;
    private final String mailFrom;
    private final String publicUrl;
    private final SecureRandom random=new SecureRandom();

    public PasswordResetService(UserRepository users,PasswordResetTokenRepository resetTokens,
            PasswordEncoder passwords,ObjectProvider<JavaMailSender> mailSenders,
            @Value("${vcation.mail.enabled:false}") boolean mailEnabled,
            @Value("${vcation.mail.from:}") String mailFrom,
            @Value("${vcation.mail.public-url:https://janani-shakthi.github.io/React-Travel}") String publicUrl) {
        this.users=users; this.resetTokens=resetTokens; this.passwords=passwords;
        this.mailSenders=mailSenders; this.mailEnabled=mailEnabled; this.mailFrom=mailFrom; this.publicUrl=publicUrl;
    }

    @Transactional
    public void requestReset(String email) {
        var user=users.findByEmail(email.toLowerCase().trim());
        if(user.isEmpty()||!mailEnabled||mailFrom==null||mailFrom.isBlank()||publicUrl==null||publicUrl.isBlank()) return;
        JavaMailSender sender=mailSenders.getIfAvailable();
        if(sender==null) {
            log.warn("Password reset requested but mail delivery is not configured.");
            return;
        }

        resetTokens.deleteByUser_Id(user.get().getId());
        resetTokens.deleteByExpiresAtBefore(Instant.now());

        byte[] bytes=new byte[32];
        random.nextBytes(bytes);
        String rawToken=Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        String tokenHash=sha256(rawToken);
        resetTokens.save(new PasswordResetToken(user.get(),tokenHash,Instant.now().plusSeconds(30*60L)));

        String resetUrl=publicUrl.replaceAll("/+$","")+"/reset-password?token="+rawToken;
        SimpleMailMessage message=new SimpleMailMessage();
        message.setFrom(mailFrom);
        message.setTo(user.get().getEmail());
        message.setSubject("Reset your Vcation password");
        message.setText("A password reset was requested for your Vcation account.\n\n"
                +"Use this link within 30 minutes to choose a new password:\n"+resetUrl
                +"\n\nIf you did not request this, you can ignore this email.");
        try {
            sender.send(message);
        } catch(Exception ex) {
            resetTokens.deleteByTokenHash(tokenHash);
            log.warn("Password reset email delivery failed: {}",ex.getClass().getSimpleName());
        }
    }

    @Transactional
    public void resetPassword(String token,String newPassword) {
        if(token==null||token.isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Password reset token is missing.");
        if(newPassword==null||newPassword.length()<8||newPassword.length()>72)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Password must be between 8 and 72 characters.");
        String hash=sha256(token);
        PasswordResetToken reset=resetTokens.findByTokenHash(hash)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.BAD_REQUEST,"This password reset link is invalid or expired."));
        if(!reset.isUsableAt(Instant.now()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"This password reset link is invalid or expired.");
        var user=reset.getUser();
        user.setPasswordHash(passwords.encode(newPassword));
        users.save(user);
        reset.markUsed();
        resetTokens.save(reset);
        resetTokens.deleteByUser_Id(user.getId());
    }

    private String sha256(String value) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch(Exception ex) {
            throw new IllegalStateException("Unable to hash reset token.",ex);
        }
    }
}
