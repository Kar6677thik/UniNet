package com.uninet.backend.repository;

import com.uninet.backend.model.Server;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ServerRepository extends JpaRepository<Server, UUID> {
    List<Server> findByCommunity_Id(UUID communityId);
    List<Server> findByCommunity_Slug(String communitySlug);
    Optional<Server> findBySlug(String slug);
    Optional<Server> findBySlugAndCommunity_Slug(String serverSlug, String communitySlug);
}
