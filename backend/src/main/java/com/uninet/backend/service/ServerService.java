package com.uninet.backend.service;

import com.uninet.backend.dto.ServerResponse;
import com.uninet.backend.exception.ResourceNotFoundException;
import com.uninet.backend.model.AppUser;
import com.uninet.backend.model.Community;
import com.uninet.backend.model.Server;
import com.uninet.backend.repository.ServerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class ServerService {

    private final ServerRepository serverRepository;
    private final CommunityService communityService;

    public ServerService(ServerRepository serverRepository,
                         CommunityService communityService) {
        this.serverRepository = serverRepository;
        this.communityService = communityService;
    }

    public List<ServerResponse> getServersByCommunitySlug(String communitySlug) {
        return serverRepository.findByCommunity_Slug(communitySlug).stream()
                .map(this::mapToResponse)
                .toList();
    }

    public ServerResponse getServer(String communitySlug, String serverSlug) {
        Server server = serverRepository.findBySlugAndCommunity_Slug(serverSlug, communitySlug)
                .orElseThrow(() -> new ResourceNotFoundException("Server", serverSlug));
        return mapToResponse(server);
    }

    @Transactional
    public ServerResponse createServer(String communitySlug,
                                       String name,
                                       String slug,
                                       String description,
                                       String accentColor,
                                       AppUser owner) {
        Community community = communityService.getBySlug(communitySlug);
        Instant now = Instant.now();
        Server server = Server.builder()
                .name(name)
                .slug(slug)
                .description(description)
                .accentColor(accentColor)
                .community(community)
                .owner(owner)
                .createdAt(now)
                .updatedAt(now)
                .build();
        if (owner != null) {
            server.getMembers().add(owner);
        }
        Server saved = serverRepository.save(server);
        return mapToResponse(saved);
    }

    private ServerResponse mapToResponse(Server server) {
        return new ServerResponse(
                server.getId(),
                server.getName(),
                server.getSlug(),
                server.getDescription(),
                server.getAccentColor(),
                server.getCommunity() != null ? server.getCommunity().getSlug() : null,
                server.getCreatedAt(),
                server.getMembers() != null ? server.getMembers().size() : 0
        );
    }
}
