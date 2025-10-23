package com.uninet.backend.dto;

import java.util.UUID;

public record CommunityResponse(
        UUID id,
        String slug,
        String name,
        String description,
        String coverImageUrl,
        long memberCount,
        long serverCount
) {
}
