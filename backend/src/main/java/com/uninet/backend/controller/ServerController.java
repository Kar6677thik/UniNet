package com.uninet.backend.controller;

import com.uninet.backend.dto.ServerResponse;
import com.uninet.backend.model.AppUser;
import com.uninet.backend.service.ServerService;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/communities/{communitySlug}/servers")
public class ServerController {

    private final ServerService serverService;

    public ServerController(ServerService serverService) {
        this.serverService = serverService;
    }

    @GetMapping
    public ResponseEntity<List<ServerResponse>> getCommunityServers(@PathVariable String communitySlug) {
        return ResponseEntity.ok(serverService.getServersByCommunitySlug(communitySlug));
    }

    @GetMapping("/{serverSlug}")
    public ResponseEntity<ServerResponse> getServer(@PathVariable String communitySlug,
                                                    @PathVariable String serverSlug) {
        return ResponseEntity.ok(serverService.getServer(communitySlug, serverSlug));
    }

    public record CreateServerRequest(
            @NotBlank String name,
            @NotBlank String slug,
            String description,
            String accentColor
    ) {
    }

    @PostMapping
    public ResponseEntity<ServerResponse> createServer(@PathVariable String communitySlug,
                                                       @RequestBody CreateServerRequest request,
                                                       @AuthenticationPrincipal AppUser currentUser) {
        return ResponseEntity.ok(serverService.createServer(
                communitySlug,
                request.name(),
                request.slug(),
                request.description(),
                request.accentColor(),
                currentUser
        ));
    }
}
