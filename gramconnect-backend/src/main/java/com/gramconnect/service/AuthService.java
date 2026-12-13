package com.gramconnect.service;

import com.gramconnect.dto.auth.AuthResponse;
import com.gramconnect.dto.auth.LoginRequest;
import com.gramconnect.dto.auth.RegisterRequest;
import com.gramconnect.dto.user.UserDto;
import com.gramconnect.entity.*;
import com.gramconnect.exception.BusinessException;
import com.gramconnect.exception.DuplicateResourceException;
import com.gramconnect.exception.ResourceNotFoundException;
import com.gramconnect.repository.*;
import com.gramconnect.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final VendorProfileRepository vendorProfileRepository;
    private final DeliveryPartnerProfileRepository deliveryPartnerProfileRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final NotificationService notificationService;

    @Value("${gramconnect.jwt.refresh-token-expiry}")
    private long refreshTokenExpiry;

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email is already registered: " + request.getEmail());
        }
        if (userRepository.existsByPhone(request.getPhone())) {
            throw new DuplicateResourceException("Phone number is already registered: " + request.getPhone());
        }

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .isActive(true)
                .emailVerified(false)
                .build();
        user = userRepository.save(user);

        if (request.getRole() == User.Role.VENDOR) {
            vendorProfileRepository.save(VendorProfile.builder()
                    .userId(user.getId())
                    .storeName(request.getName() + "'s Store")
                    .villageName("Not Set")
                    .district("Not Set")
                    .phone(request.getPhone())
                    .isVerified(false)
                    .isActive(true)
                    .build());
        } else if (request.getRole() == User.Role.DELIVERY_PARTNER) {
            deliveryPartnerProfileRepository.save(DeliveryPartnerProfile.builder()
                    .userId(user.getId())
                    .isAvailable(true)
                    .build());
        }

        notificationService.createNotification(user,
                "Welcome to GramConnect!",
                "Your account has been created successfully.",
                Notification.Type.SYSTEM, null);

        return buildAuthResponse(user);
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User", request.getEmail()));
        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);
        return buildAuthResponse(user);
    }

    public AuthResponse refreshToken(String refreshTokenValue) {
        RefreshToken token = refreshTokenRepository.findByToken(refreshTokenValue)
                .orElseThrow(() -> new BusinessException("Invalid refresh token"));

        if (Boolean.TRUE.equals(token.getIsRevoked()) || token.isExpired()) {
            throw new BusinessException("Refresh token expired or revoked. Please login again.");
        }

        token.setIsRevoked(true);
        refreshTokenRepository.save(token);

        User user = userRepository.findById(token.getUserId())
                .orElseThrow(() -> new BusinessException("User not found"));
        return buildAuthResponse(user);
    }

    public void logout(String userId) {
        refreshTokenRepository.findByUserId(userId).forEach(t -> {
            t.setIsRevoked(true);
            refreshTokenRepository.save(t);
        });
    }

    public void forgotPassword(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("No account found with email: " + email));
        String resetToken = java.util.UUID.randomUUID().toString();
        user.setPasswordResetToken(resetToken);
        user.setPasswordResetExpiresAt(LocalDateTime.now().plusHours(1));
        userRepository.save(user);
        log.info("Password reset token for {}: {}", email, resetToken);
    }

    public void resetPassword(String token, String newPassword) {
        User user = userRepository.findAll().stream()
                .filter(u -> token.equals(u.getPasswordResetToken()))
                .findFirst()
                .orElseThrow(() -> new BusinessException("Invalid or expired reset token"));

        if (user.getPasswordResetExpiresAt() == null ||
                LocalDateTime.now().isAfter(user.getPasswordResetExpiresAt())) {
            throw new BusinessException("Password reset token has expired");
        }

        user.setPasswordHash(passwordEncoder.encode(newPassword));
        user.setPasswordResetToken(null);
        user.setPasswordResetExpiresAt(null);
        userRepository.save(user);
        logout(user.getId());
    }

    private AuthResponse buildAuthResponse(User user) {
        String accessToken = jwtService.generateAccessToken(user);
        String refreshTokenValue = jwtService.generateRefreshTokenValue();

        refreshTokenRepository.save(RefreshToken.builder()
                .userId(user.getId())
                .token(refreshTokenValue)
                .expiresAt(LocalDateTime.now().plusSeconds(refreshTokenExpiry / 1000))
                .build());

        return AuthResponse.builder()
                .user(UserDto.from(user))
                .tokens(AuthResponse.TokenDto.builder()
                        .accessToken(accessToken)
                        .refreshToken(refreshTokenValue)
                        .tokenType("Bearer")
                        .expiresIn(jwtService.getAccessTokenExpiry())
                        .build())
                .build();
    }
}
