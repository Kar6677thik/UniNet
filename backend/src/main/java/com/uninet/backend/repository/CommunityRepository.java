package com.uninet.backend.repository;

import com.uninet.backend.model.Community;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface CommunityRepository extends JpaRepository<Community, UUID> {
    Optional<Community> findBySlug(String slug);
    boolean existsBySlug(String slug);
}
