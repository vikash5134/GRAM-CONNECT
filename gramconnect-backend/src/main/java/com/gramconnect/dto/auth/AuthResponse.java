package com.gramconnect.dto.auth;

import com.gramconnect.dto.user.UserDto;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AuthResponse {
    private UserDto user;
    private TokenDto tokens;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class TokenDto {
        private String accessToken;
        private String refreshToken;
        private String tokenType;
        private long expiresIn;
    }
}
