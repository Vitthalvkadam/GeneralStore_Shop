package com.shopready.web;

import com.shopready.dto.Dtos.*;
import com.shopready.repo.AdminRepository;
import com.shopready.security.JwtService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AdminRepository admins;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthController(AdminRepository admins, PasswordEncoder encoder, JwtService jwt) {
        this.admins = admins; this.encoder = encoder; this.jwt = jwt;
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest r) {
        var admin = admins.findByEmail(r.email().trim().toLowerCase())
                .filter(a -> encoder.matches(r.password(), a.passwordHash))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Wrong email or password"));
        return new LoginResponse(jwt.generate(admin.email), admin.email);
    }
}
