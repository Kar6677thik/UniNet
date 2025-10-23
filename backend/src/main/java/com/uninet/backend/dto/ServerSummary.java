package com.uninet.backend.dto;

import java.util.UUID;

public record ServerSummary(
        UUID id,
        String name,
        String slug,
        String description,
        Long memberCount
) {
}
