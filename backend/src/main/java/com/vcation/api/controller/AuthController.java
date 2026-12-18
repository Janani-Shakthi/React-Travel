package com.vcation.api.controller;

import com.vcation.api.entity.UserAccount;
import com.vcation.api.repository.UserRepository;
import com.vcation.api.security.CurrentUser;
import com.vcation.api.service.AuthService;
import com.vcation.api.service.PasswordResetService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final AuthService auth;
    private final UserRepository users;
    private final PasswordResetService passwordResets;

    public AuthController(AuthService auth,UserRepository users,PasswordResetService passwordResets) {
        this.auth=auth; this.users=users; this.passwordResets=passwordResets;
    }

    @PostMapping("/register")
    public AuthResponse register(@Valid @RequestBody RegisterRequest body) {
        var result=auth.register(body.name(),body.email(),body.password());
        return response(result.token(),result.user());
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest body) {
        var result=auth.login(body.email(),body.password());
        return response(result.token(),result.user());
    }

    @PostMapping("/forgot-password")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public Map<String,String> forgotPassword(@Valid @RequestBody ForgotPasswordRequest body) {
        passwordResets.requestReset(body.email());
        return Map.of("message","If an account exists for that email and mail delivery is configured, a password reset link will be sent.");
    }

    @PostMapping("/reset-password")
    public Map<String,String> resetPassword(@Valid @RequestBody ResetPasswordRequest body) {
        passwordResets.resetPassword(body.token(),body.newPassword());
        return Map.of("message","Your password has been updated. You can now sign in.");
    }

    @GetMapping("/me")
    public UserResponse me() { return view(users.findById(CurrentUser.id()).orElseThrow()); }

    private AuthResponse response(String token,UserAccount user) { return new AuthResponse(token,view(user)); }
    private UserResponse view(UserAccount user) { return new UserResponse(user.getId().toString(),user.getDisplayName(),user.getEmail()); }

    public record RegisterRequest(@NotBlank @Size(max=120) String name,@Email @NotBlank String email,@NotBlank @Size(min=8,max=72) String password) {}
    public record LoginRequest(@Email @NotBlank String email,@NotBlank @Size(max=72) String password) {}
    public record ForgotPasswordRequest(@Email @NotBlank String email) {}
    public record ResetPasswordRequest(@NotBlank String token,@NotBlank @Size(min=8,max=72) String newPassword) {}
    public record UserResponse(String id,String name,String email) {}
    public record AuthResponse(String token,UserResponse user) {}
}
