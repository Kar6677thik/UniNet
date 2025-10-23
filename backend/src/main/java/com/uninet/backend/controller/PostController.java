package com.uninet.backend.controller;

import com.uninet.backend.dto.CreatePostRequest;
import com.uninet.backend.dto.PostResponse;
import com.uninet.backend.model.AppUser;
import com.uninet.backend.service.PostService;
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
@RequestMapping("/api/posts")
public class PostController {

    private final PostService postService;

    public PostController(PostService postService) {
        this.postService = postService;
    }

    @GetMapping
    public ResponseEntity<List<PostResponse>> getFeed() {
        return ResponseEntity.ok(postService.feed());
    }

    @GetMapping("/author/{authorId}")
    public ResponseEntity<List<PostResponse>> getPostsByAuthor(@PathVariable UUID authorId) {
        return ResponseEntity.ok(postService.postsByAuthor(authorId));
    }

    @GetMapping("/communities/{communitySlug}")
    public ResponseEntity<List<PostResponse>> getCommunityPosts(@PathVariable String communitySlug) {
        return ResponseEntity.ok(postService.postsByCommunitySlug(communitySlug));
    }

    @GetMapping("/communities/{communitySlug}/servers/{serverSlug}")
    public ResponseEntity<List<PostResponse>> getServerPosts(@PathVariable String communitySlug,
                                                             @PathVariable String serverSlug) {
        return ResponseEntity.ok(postService.postsByServerSlug(communitySlug, serverSlug));
    }

    @PostMapping("/communities/{communitySlug}")
    public ResponseEntity<PostResponse> createCommunityPost(@PathVariable String communitySlug,
                                                            @RequestBody @Valid CreatePostRequest request,
                                                            @AuthenticationPrincipal AppUser currentUser) {
        return ResponseEntity.ok(postService.createCommunityPost(
                communitySlug,
                request.title(),
                request.content(),
                currentUser
        ));
    }

    @PostMapping("/communities/{communitySlug}/servers/{serverSlug}")
    public ResponseEntity<PostResponse> createServerPost(@PathVariable String communitySlug,
                                                         @PathVariable String serverSlug,
                                                         @RequestBody @Valid CreatePostRequest request,
                                                         @AuthenticationPrincipal AppUser currentUser) {
        return ResponseEntity.ok(postService.createServerPost(
                communitySlug,
                serverSlug,
                request.title(),
                request.content(),
                currentUser
        ));
    }
}
