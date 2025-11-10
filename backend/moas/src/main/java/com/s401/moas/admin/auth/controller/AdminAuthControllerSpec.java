package com.s401.moas.admin.auth.controller;

import com.s401.moas.admin.auth.controller.request.AdminLoginRequest;
import com.s401.moas.admin.auth.controller.request.AdminRefreshRequest;
import com.s401.moas.admin.auth.controller.request.AdminSignupRequest;
import com.s401.moas.admin.auth.controller.response.AdminLoginResponse;
import com.s401.moas.admin.auth.controller.response.AdminSignupResponse;
import com.s401.moas.admin.auth.controller.response.AdminTokenResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;

@Tag(name = "Admin Auth", description = "관리자 인증 API")
public interface AdminAuthControllerSpec {

    @Operation(summary = "관리자 회원가입", description = "새로운 관리자 계정 생성")
    @PostMapping("/signup")
    ResponseEntity<AdminSignupResponse> signup(@Valid @RequestBody AdminSignupRequest request);

    @Operation(summary = "관리자 로그인", description = "ID/PW 기반 관리자 로그인")
    @PostMapping("/login")
    ResponseEntity<AdminLoginResponse> login(@Valid @RequestBody AdminLoginRequest request);

    @Operation(summary = "관리자 토큰 갱신", description = "Refresh Token으로 새로운 Access Token 발급")
    @PostMapping("/refresh")
    ResponseEntity<AdminTokenResponse> refresh(@Valid @RequestBody AdminRefreshRequest request);

    @Operation(summary = "관리자 로그아웃", description = "Refresh Token 삭제")
    @PostMapping("/logout")
    ResponseEntity<Void> logout(@RequestHeader("Authorization") String authorization,
                                @Valid @RequestBody AdminRefreshRequest request);
}