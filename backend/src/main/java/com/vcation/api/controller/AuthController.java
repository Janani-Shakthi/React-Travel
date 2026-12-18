package com.vcation.api.controller;
import com.vcation.api.entity.UserAccount;
import com.vcation.api.repository.UserRepository;
import com.vcation.api.security.CurrentUser;
import com.vcation.api.service.AuthService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/v1/auth")
public class AuthController {
    private final AuthService auth; private final UserRepository users;
    public AuthController(AuthService auth,UserRepository users) { this.auth=auth; this.users=users; }
    @PostMapping("/register") public AuthResponse register(@Valid @RequestBody RegisterRequest body) { var result=auth.register(body.name(),body.email(),body.password()); return response(result.token(),result.user()); }
    @PostMapping("/login") public AuthResponse login(@Valid @RequestBody LoginRequest body) { var result=auth.login(body.email(),body.password()); return response(result.token(),result.user()); }
    @GetMapping("/me") public UserResponse me() { return view(users.findById(CurrentUser.id()).orElseThrow()); }
    private AuthResponse response(String token,UserAccount user) { return new AuthResponse(token,view(user)); }
    private UserResponse view(UserAccount user) { return new UserResponse(user.getId().toString(),user.getDisplayName(),user.getEmail()); }
    public record RegisterRequest(@NotBlank @Size(max=120) String name,@Email @NotBlank String email,@NotBlank @Size(min=8,max=72) String password) {}
    public record LoginRequest(@Email @NotBlank String email,@NotBlank @Size(max=72) String password) {}
    public record UserResponse(String id,String name,String email) {}
    public record AuthResponse(String token,UserResponse user) {}
}
