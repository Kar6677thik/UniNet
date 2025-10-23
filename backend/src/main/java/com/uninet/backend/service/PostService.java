package com.uninet.backend.service;

import com.uninet.backend.dto.PostResponse;
import com.uninet.backend.exception.ResourceNotFoundException;
import com.uninet.backend.model.AppUser;
import com.uninet.backend.model.Community;
import com.uninet.backend.model.Post;
import com.uninet.backend.model.Server;
import com.uninet.backend.repository.PostRepository;
import com.uninet.backend.repository.ServerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class PostService {

    private final PostRepository postRepository;
    private final CommunityService communityService;
    private final ServerRepository serverRepository;

    public PostService(PostRepository postRepository,
                       CommunityService communityService,
                       ServerRepository serverRepository) {
        this.postRepository = postRepository;
        this.communityService = communityService;
        this.serverRepository = serverRepository;
    }

    public List<PostResponse> feed() {
        return postRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<PostResponse> postsByCommunitySlug(String communitySlug) {
        Community community = communityService.getBySlug(communitySlug);
        return postRepository.findByCommunity_IdOrderByCreatedAtDesc(community.getId()).stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<PostResponse> postsByServerSlug(String communitySlug, String serverSlug) {
        Server server = serverRepository.findBySlugAndCommunity_Slug(serverSlug, communitySlug)
                .orElseThrow(() -> new ResourceNotFoundException("Server", serverSlug));
        return postRepository.findByServer_IdOrderByCreatedAtDesc(server.getId()).stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<PostResponse> postsByAuthor(UUID userId) {
        return postRepository.findByAuthor_IdOrderByCreatedAtDesc(userId).stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public PostResponse createCommunityPost(String communitySlug,
                                            String title,
                                            String content,
                                            AppUser author) {
        if (author == null) {
            throw new IllegalArgumentException("Author is required");
        }
        Community community = communityService.getBySlug(communitySlug);

        Post post = Post.builder()
                .title(title)
                .content(content)
                .author(author)
                .community(community)
                .createdAt(Instant.now())
                .build();
        return mapToResponse(postRepository.save(post));
    }

    @Transactional
    public PostResponse createServerPost(String communitySlug,
                                         String serverSlug,
                                         String title,
                                         String content,
                                         AppUser author) {
        if (author == null) {
            throw new IllegalArgumentException("Author is required");
        }
        Community community = communityService.getBySlug(communitySlug);
        Server server = serverRepository.findBySlugAndCommunity_Slug(serverSlug, communitySlug)
                .orElseThrow(() -> new ResourceNotFoundException("Server", serverSlug));

        Post post = Post.builder()
                .title(title)
                .content(content)
                .author(author)
                .community(community)
                .server(server)
                .createdAt(Instant.now())
                .build();

        if (!server.getMembers().contains(author)) {
            server.getMembers().add(author);
        }

        return mapToResponse(postRepository.save(post));
    }

    private PostResponse mapToResponse(Post post) {
        return new PostResponse(
                post.getId(),
                post.getTitle(),
                post.getContent(),
                post.getCreatedAt(),
                post.getAuthor() != null ? post.getAuthor().getId() : null,
                post.getAuthor() != null ? post.getAuthor().getDisplayName() : null,
                post.getCommunity() != null ? post.getCommunity().getSlug() : null,
                post.getServer() != null ? post.getServer().getSlug() : null
        );
    }
}
