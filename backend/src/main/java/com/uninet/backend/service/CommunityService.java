package com.uninet.backend.service;

import com.uninet.backend.dto.CommunityResponse;
import com.uninet.backend.dto.ServerSummary;
import com.uninet.backend.model.AppUser;
import com.uninet.backend.model.Community;
import com.uninet.backend.repository.CommunityRepository;
import com.uninet.backend.repository.ServerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class CommunityService {

    private final CommunityRepository communityRepository;
    private final ServerRepository serverRepository;

    public CommunityService(CommunityRepository communityRepository,
                             ServerRepository serverRepository) {
        this.communityRepository = communityRepository;
        this.serverRepository = serverRepository;
    }

    public List<Community> getAll() {
        return communityRepository.findAll();
    }

    public List<CommunityResponse> getAllResponses() {
        return communityRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public Community getBySlug(String slug) {
        return communityRepository.findBySlug(slug)
                .orElseThrow(() -> new IllegalArgumentException("Community not found"));
    }

    public CommunityResponse getResponseBySlug(String slug) {
        return mapToResponse(getBySlug(slug));
    }

    @Transactional
    public CommunityResponse createCommunity(String name,
                                             String slug,
                                             String description,
                                             String coverImageUrl,
                                             AppUser owner) {
        if (communityRepository.existsBySlug(slug)) {
            throw new IllegalArgumentException("Community slug already in use");
        }

        Instant now = Instant.now();
        Community community = Community.builder()
                .name(name)
                .slug(slug)
                .description(description)
                .coverImageUrl(coverImageUrl)
                .owner(owner)
                .createdAt(now)
                .updatedAt(now)
                .build();
        if (owner != null) {
            community.getMembers().add(owner);
        }

        Community saved = communityRepository.save(community);
        return mapToResponse(saved);
    }

    public List<ServerSummary> getServerSummaries(String communitySlug) {
        return serverRepository.findByCommunity_Slug(communitySlug).stream()
                .map(server -> new ServerSummary(
                        server.getId(),
                        server.getName(),
                        server.getSlug(),
                        server.getDescription(),
                        (long) server.getMembers().size()
                ))
                .toList();
    }

    public Community getById(UUID id) {
        return communityRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Community not found"));
    }

    public CommunityResponse getResponseById(UUID id) {
        return mapToResponse(getById(id));
    }

    private CommunityResponse mapToResponse(Community community) {
        return new CommunityResponse(
                community.getId(),
                community.getSlug(),
                community.getName(),
                community.getDescription(),
                community.getCoverImageUrl(),
                community.getMembers() != null ? community.getMembers().size() : 0,
                community.getServers() != null ? community.getServers().size() : 0
        );
    }
}
