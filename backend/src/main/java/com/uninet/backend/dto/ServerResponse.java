package com.uninet.backend.dto;

import java.time.Instant;
import java.util.UUID;

public record ServerResponse(
        UUID id,
        String name,
        String slug,
        String description,
        String accentColor,
        String communitySlug,
        Instant createdAt,
        long memberCount
) {
}
