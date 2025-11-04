package com.s401.moas.global.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.s401.moas.auth.service.RefreshTokenService;
import com.s401.moas.global.security.JWTFilter;
import com.s401.moas.global.security.JWTUtil;
import com.s401.moas.global.security.SecurityWhitelist;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JWTUtil jwtUtil;
    private final RefreshTokenService refreshTokenService;
    private final ObjectMapper objectMapper;

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        // JWTFilter를 UsernamePasswordAuthenticationFilter 전에 추가
        JWTFilter jwtFilter = new JWTFilter(jwtUtil, refreshTokenService, objectMapper);
        
        http
                .cors(Customizer.withDefaults())
                .csrf(AbstractHttpConfigurer::disable)
                // 추후 웹훅 경로는 CSRF 보호 예외 처리해야함 .ignoringRequestMatchers("/api/payments/webhook/toss")
                .sessionManagement(sm -> sm.sessionCreationPolicy((SessionCreationPolicy.STATELESS)))
                .authorizeHttpRequests(auth -> SecurityWhitelist.configureWhitelist(auth)
                        .anyRequest().authenticated())
                // 기본 인증 채널 비활성화
                .httpBasic(AbstractHttpConfigurer::disable)
                .formLogin(AbstractHttpConfigurer::disable)
                .logout(AbstractHttpConfigurer::disable)
                // JWTFilter 추가 (UsernamePasswordAuthenticationFilter 전에 실행)
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
        ;
        return http.build();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource(
            @Value("${app.cors.allowed-origins}") List<String> origins,
            @Value("${app.cors.allowed-headers}") List<String> headers,
            @Value("${app.cors.allowed-methods}") List<String> methods,
            @Value("${app.cors.allow-credentials}") boolean allowCreds
    ) {
        CorsConfiguration c = new CorsConfiguration();
        c.setAllowedOrigins(origins);
        c.setAllowedHeaders(headers);
        c.setAllowedMethods(methods);
        c.setAllowCredentials(allowCreds);
        c.setExposedHeaders(List.of("Authorization", "Set-Cookie"));
        UrlBasedCorsConfigurationSource s = new UrlBasedCorsConfigurationSource();
        s.registerCorsConfiguration("/**", c);
        return s;
    }
}
