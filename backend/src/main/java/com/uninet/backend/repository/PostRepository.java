package com.uninet.backend.repository;

import com.uninet.backend.model.Post;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface PostRepository extends JpaRepository<Post, UUID> {
    List<Post> findByCommunity_IdOrderByCreatedAtDesc(UUID communityId);
    List<Post> findByServer_IdOrderByCreatedAtDesc(UUID serverId);
    List<Post> findByAuthor_IdOrderByCreatedAtDesc(UUID authorId);
    List<Post> findAllByOrderByCreatedAtDesc();
}
