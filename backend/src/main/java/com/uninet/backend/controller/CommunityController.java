package com.uninet.backend.controller;

import com.uninet.backend.dto.CommunityResponse;
import com.uninet.backend.dto.CreateCommunityRequest;
import com.uninet.backend.dto.ServerSummary;
import com.uninet.backend.model.AppUser;
import com.uninet.backend.service.CommunityService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/communities")
public class CommunityController {

    private final CommunityService communityService;

    public CommunityController(CommunityService communityService) {
        this.communityService = communityService;
    }

    @GetMapping
    public ResponseEntity<List<CommunityResponse>> getCommunities() {
        return ResponseEntity.ok(communityService.getAllResponses());
    }

    @GetMapping("/{slug}")
    public ResponseEntity<CommunityResponse> getCommunity(@PathVariable String slug) {
        return ResponseEntity.ok(communityService.getResponseBySlug(slug));
    }

    @GetMapping("/{slug}/servers")
    public ResponseEntity<List<ServerSummary>> getCommunityServers(@PathVariable String slug) {
        return ResponseEntity.ok(communityService.getServerSummaries(slug));
    }

    @PostMapping
    public ResponseEntity<CommunityResponse> createCommunity(@RequestBody @Valid CreateCommunityRequest request,
                                                              @AuthenticationPrincipal AppUser currentUser) {
        return ResponseEntity.ok(communityService.createCommunity(
                request.name(),
                request.slug(),
                request.description(),
                request.coverImageUrl(),
                currentUser
        ));
    }

    @GetMapping("/id/{id}")
    public ResponseEntity<CommunityResponse> getCommunityById(@PathVariable UUID id) {
        return ResponseEntity.ok(communityService.getResponseById(id));
    }
}
