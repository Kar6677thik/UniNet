package com.uninet.backend.service;

import com.uninet.backend.dto.AuthResponse;
import com.uninet.backend.dto.LoginRequest;
import com.uninet.backend.dto.RegisterRequest;
import com.uninet.backend.model.AppRole;
import com.uninet.backend.model.AppUser;
import com.uninet.backend.repository.AppUserRepository;
import com.uninet.backend.security.jwt.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Locale;
import java.util.Set;

@Service
@Transactional
public class AuthService {

    private static final String ALLOWED_DOMAIN = "iare.ac.in";

    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthService(AppUserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    public AuthResponse register(RegisterRequest request) {
        validateEmailDomain(request.email());
        if (userRepository.existsByEmail(request.email().toLowerCase(Locale.ROOT))) {
            throw new IllegalArgumentException("Email already registered");
        }

        Instant now = Instant.now();
        AppUser user = AppUser.builder()
                .firstName(request.firstName())
                .lastName(request.lastName())
                .displayName(request.displayName())
                .email(request.email().toLowerCase(Locale.ROOT))
                .password(passwordEncoder.encode(request.password()))
                .roles(Set.of(AppRole.ROLE_USER))
                .createdAt(now)
                .updatedAt(now)
                .enabled(true)
                .locked(false)
                .build();

        AppUser savedUser = userRepository.save(user);
        String token = jwtService.generateToken(savedUser);
        return new AuthResponse(token, savedUser.getId().toString(), savedUser.getDisplayName());
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.email().toLowerCase(Locale.ROOT),
                        request.password()
                )
        );

        AppUser user = (AppUser) authentication.getPrincipal();
        String token = jwtService.generateToken(user);
        return new AuthResponse(token, user.getId().toString(), user.getDisplayName());
    }

    private void validateEmailDomain(String email) {
        String normalized = email.toLowerCase(Locale.ROOT);
        if (!normalized.endsWith("@" + ALLOWED_DOMAIN)) {
            throw new IllegalArgumentException("Only institutional emails are allowed");
        }
    }
}
