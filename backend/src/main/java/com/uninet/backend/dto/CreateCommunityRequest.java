package com.uninet.backend.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateCommunityRequest(
        @NotBlank String name,
        @NotBlank String slug,
        String description,
        String coverImageUrl
) {
}
