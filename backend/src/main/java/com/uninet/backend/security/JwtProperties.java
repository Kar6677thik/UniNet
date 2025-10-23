package com.uninet.backend.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "uninet.security.jwt")
public record JwtProperties(
        String secret,
        int expirationMinutes
) {
}
