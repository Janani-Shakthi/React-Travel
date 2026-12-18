package com.vcation.api.service;
import com.vcation.api.entity.UserAccount;
import com.vcation.api.repository.UserRepository;
import com.vcation.api.security.TokenService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
@Service
public class AuthService {
    private final UserRepository users; private final PasswordEncoder passwords; private final TokenService tokens;
    public AuthService(UserRepository users,PasswordEncoder passwords,TokenService tokens) { this.users=users; this.passwords=passwords; this.tokens=tokens; }
    public AuthResult register(String name,String email,String password) {
        String normalized=email.toLowerCase().trim();
        if(users.existsByEmail(normalized)) throw new ResponseStatusException(HttpStatus.CONFLICT,"An account with this email already exists.");
        UserAccount user=users.save(new UserAccount(name,normalized,passwords.encode(password)));
        return new AuthResult(tokens.create(user.getId()),user);
    }
    public AuthResult login(String email,String password) {
        UserAccount user=users.findByEmail(email.toLowerCase().trim()).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Email or password is incorrect."));
        if(!passwords.matches(password,user.getPasswordHash())) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Email or password is incorrect.");
        return new AuthResult(tokens.create(user.getId()),user);
    }
    public void changePassword(java.util.UUID userId,String currentPassword,String newPassword) {
        UserAccount user=users.findById(userId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Account not found."));
        if(!passwords.matches(currentPassword,user.getPasswordHash()))
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Your current password is incorrect.");
        user.setPasswordHash(passwords.encode(newPassword));
        users.save(user);
    }

    public record AuthResult(String token,UserAccount user) {}
}
