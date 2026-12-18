package com.vcation.api.service;

import com.vcation.api.repository.PasswordResetTokenRepository;
import com.vcation.api.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class PasswordResetServiceTest {
    @Test
    void forgotPasswordDoesNotRevealUnknownEmailOrCreateToken() {
        UserRepository users=mock(UserRepository.class);
        PasswordResetTokenRepository tokens=mock(PasswordResetTokenRepository.class);
        PasswordEncoder passwords=mock(PasswordEncoder.class);
        @SuppressWarnings("unchecked")
        ObjectProvider<JavaMailSender> mail=mock(ObjectProvider.class);
        when(users.findByEmail("unknown@example.com")).thenReturn(Optional.empty());

        PasswordResetService service=new PasswordResetService(users,tokens,passwords,mail,false,"","");
        assertDoesNotThrow(()->service.requestReset("unknown@example.com"));
        verify(tokens,never()).save(any());
        verifyNoInteractions(mail);
    }

    @Test
    void resetPasswordRejectsAnUnknownToken() {
        UserRepository users=mock(UserRepository.class);
        PasswordResetTokenRepository tokens=mock(PasswordResetTokenRepository.class);
        PasswordEncoder passwords=mock(PasswordEncoder.class);
        @SuppressWarnings("unchecked")
        ObjectProvider<JavaMailSender> mail=mock(ObjectProvider.class);
        when(tokens.findByTokenHash(anyString())).thenReturn(Optional.empty());

        PasswordResetService service=new PasswordResetService(users,tokens,passwords,mail,false,"","");
        assertThrows(ResponseStatusException.class,()->service.resetPassword("not-a-valid-token","new-password-123"));
    }
}
