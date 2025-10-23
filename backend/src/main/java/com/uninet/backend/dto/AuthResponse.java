package com.uninet.backend.dto;

public record AuthResponse(
        String token,
        String userId,
        String displayName
) {
}
