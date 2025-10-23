package com.uninet.backend.config;

import com.uninet.backend.model.AppRole;
import com.uninet.backend.model.AppUser;
import com.uninet.backend.model.Community;
import com.uninet.backend.model.Post;
import com.uninet.backend.model.Server;
import com.uninet.backend.repository.AppUserRepository;
import com.uninet.backend.repository.CommunityRepository;
import com.uninet.backend.repository.PostRepository;
import com.uninet.backend.repository.ServerRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.util.List;
import java.util.Set;

@Configuration
public class DataSeeder {

    @Bean
    public CommandLineRunner seedData(AppUserRepository userRepository,
                                      CommunityRepository communityRepository,
                                      ServerRepository serverRepository,
                                      PostRepository postRepository,
                                      PasswordEncoder passwordEncoder) {
        return args -> {
            if (userRepository.count() > 0 || communityRepository.count() > 0) {
                return;
            }

            Instant now = Instant.now();

            AppUser demoUser = AppUser.builder()
                    .firstName("Aarya")
                    .lastName("Rao")
                    .displayName("Aarya Rao")
                    .email("aarya@iare.ac.in")
                    .password(passwordEncoder.encode("password123"))
                    .roles(Set.of(AppRole.ROLE_USER))
                    .createdAt(now)
                    .updatedAt(now)
                    .enabled(true)
                    .locked(false)
                    .build();
            userRepository.save(demoUser);

            Community innovationLab = Community.builder()
                    .name("Innovation Lab")
                    .slug("innovation-lab")
                    .description("Collaborate on cutting-edge projects and campus startups.")
                    .coverImageUrl(null)
                    .owner(demoUser)
                    .members(Set.of(demoUser))
                    .createdAt(now)
                    .updatedAt(now)
                    .build();
            communityRepository.save(innovationLab);

            Server generalServer = Server.builder()
                    .name("General")
                    .slug("general")
                    .description("Campus-wide announcements and quick updates.")
                    .accentColor("#6B5BFF")
                    .community(innovationLab)
                    .owner(demoUser)
                    .members(Set.of(demoUser))
                    .createdAt(now)
                    .updatedAt(now)
                    .build();
            serverRepository.save(generalServer);

            Post communityPost = Post.builder()
                    .title("Welcome to Innovation Lab")
                    .content("Kick off the semester with our design sprint this Friday at 5 PM.")
                    .author(demoUser)
                    .community(innovationLab)
                    .createdAt(now.minusSeconds(3600))
                    .build();

            Post serverPost = Post.builder()
                    .title("Prototype Pitch Session")
                    .content("Share your demo decks before tomorrow's feedback round.")
                    .author(demoUser)
                    .community(innovationLab)
                    .server(generalServer)
                    .createdAt(now.minusSeconds(7200))
                    .build();

            postRepository.saveAll(List.of(communityPost, serverPost));
        };
    }
}
