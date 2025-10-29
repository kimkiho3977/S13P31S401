package com.s401.moas.application.controller;

import com.s401.moas.application.controller.request.ApplicationCreateRequest;
import com.s401.moas.application.controller.response.ApplicationCreateResponse;
import com.s401.moas.application.service.ApplicationService;
import com.s401.moas.application.service.dto.ApplicationDto;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ApplicationController {

    private final ApplicationService applicationService;

    @PostMapping("/projects/{projectId}/applications")
    public ResponseEntity<ApplicationCreateResponse> applyToProject(
            @PathVariable Long projectId, // 현재 로직에서는 미사용, 추후 유효성 검증에 사용 가능
            @Valid @RequestBody ApplicationCreateRequest request) {

        // TODO: Spring Security 등 인증/인가 기능이 구현되면, 실제 로그인한 사용자의 ID를 가져와야 합니다.
        // 예: UserDetails user = (UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        // Integer memberId = user.getId();
        Integer memberId = 1; // 임시로 회원 ID를 1로 하드코딩

        ApplicationDto createdApplicationDto = applicationService.applyToProject(
                request.getProjectPositionId(),
                memberId,
                request.getPortfolioId(),
                request.getMessage()
        );

        ApplicationCreateResponse response = ApplicationCreateResponse.from(createdApplicationDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}