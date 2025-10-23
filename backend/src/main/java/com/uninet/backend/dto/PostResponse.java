package com.uninet.backend.dto;

import java.time.Instant;
import java.util.UUID;

public record PostResponse(
        UUID id,
        String title,
        String content,
        Instant createdAt,
        UUID authorId,
        String authorDisplayName,
        String communitySlug,
        String serverSlug
) {
}
