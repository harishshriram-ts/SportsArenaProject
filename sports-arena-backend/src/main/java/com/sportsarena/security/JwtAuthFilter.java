
package com.sportsarena.security;

import com.sportsarena.entity.User;
import com.sportsarena.repository.UserRepository;

import io.jsonwebtoken.JwtException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;

import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthFilter extends OncePerRequestFilter {

    private static final Logger logger =
            LoggerFactory.getLogger(JwtAuthFilter.class);

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public JwtAuthFilter(
            JwtService jwtService,
            UserRepository userRepository
    ) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain chain
    ) throws ServletException, IOException {

        String header = request.getHeader("Authorization");

        if (header == null || !header.startsWith("Bearer ")) {
            chain.doFilter(request, response);
            return;
        }

        String token = header.substring(7);

        try {
            String email = jwtService.extractEmail(token);

            if (email == null || email.isBlank()) {
                logger.warn("JWT token does not contain a valid email");
                SecurityContextHolder.clearContext();
                chain.doFilter(request, response);
                return;
            }

            if (SecurityContextHolder.getContext().getAuthentication() == null) {

                var userOptional = userRepository.findByEmail(email);

                if (userOptional.isEmpty()) {

                    logger.warn("JWT user not found: {}", email);
                    SecurityContextHolder.clearContext();

                } else {

                    User user = userOptional.get();

                    var authorities = List.of(
                            new SimpleGrantedAuthority(
                                    "ROLE_" + user.getRole().name()
                            )
                    );

                    // IMPORTANT: Set complete User object as principal
                    var authentication =
                            new UsernamePasswordAuthenticationToken(
                                    user,
                                    null,
                                    authorities
                            );

                    authentication.setDetails(
                            new WebAuthenticationDetailsSource()
                                    .buildDetails(request)
                    );

                    SecurityContextHolder.getContext()
                            .setAuthentication(authentication);

                    logger.info(
                            "JWT authentication successful. User ID: {}, Role: {}",
                            user.getId(),
                            user.getRole()
                    );
                }
            }

        } catch (JwtException | IllegalArgumentException ex) {

            logger.error("JWT authentication failed: {}", ex.getMessage());
            SecurityContextHolder.clearContext();

        } catch (Exception ex) {

            logger.error("Unexpected error during JWT authentication", ex);
            SecurityContextHolder.clearContext();
        }

        chain.doFilter(request, response);
    }
}
