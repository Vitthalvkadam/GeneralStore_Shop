package com.shopready.security;

import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Optional;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {
    private final SecretKey key;
    private final long expiryMs;

    public JwtService(@Value("${app.jwt.secret}") String secret, @Value("${app.jwt.expiry-hours}") long hours) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8)); // needs >= 32 chars
        this.expiryMs = hours * 3600_000L;
    }

    public String generate(String email) {
        long now = System.currentTimeMillis();
        return Jwts.builder().subject(email).claim("role", "ADMIN")
                .issuedAt(new Date(now)).expiration(new Date(now + expiryMs)).signWith(key).compact();
    }

    /** Returns the admin email if the token is valid and unexpired. */
    public Optional<String> validate(String token) {
        try {
            var claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
            return "ADMIN".equals(claims.get("role", String.class)) ? Optional.ofNullable(claims.getSubject()) : Optional.empty();
        } catch (JwtException | IllegalArgumentException e) {
            return Optional.empty();
        }
    }
}
