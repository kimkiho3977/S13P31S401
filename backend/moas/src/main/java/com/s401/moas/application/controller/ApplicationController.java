package com.s401.moas.application.controller;

import com.s401.moas.application.controller.request.ApplicationCreateRequest;
import com.s401.moas.application.controller.response.ApplicationCreateResponse;
import com.s401.moas.application.service.ApplicationService;
import com.s401.moas.application.service.dto.ApplicationDto;
import com.s401.moas.global.exception.ErrorResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api")
@Tag(name = "Application", description = "지원 관리 API")
@RequiredArgsConstructor
public class ApplicationController {

    private final ApplicationService applicationService;

    @Operation(summary = "프로젝트 지원", description = "아티스트가 특정 프로젝트의 직무에 지원합니다. 성공 시 PENDING 상태의 지원서가 생성됩니다.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "프로젝트 지원 성공",
                    content = @Content(schema = @Schema(implementation = ApplicationCreateResponse.class))),
            @ApiResponse(responseCode = "400", description = "입력값 유효성 검증 실패 (e.g., 필수 파라미터 누락, 메시지 길이 초과)",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "자신이 등록한 프로젝트에 지원하는 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "프로젝트 또는 포트폴리오를 찾을 수 없는 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "이미 해당 프로젝트에 지원한 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @PostMapping("/projects/{projectId}/applications")
    public ResponseEntity<ApplicationCreateResponse> applyToProject(
            @PathVariable Long projectId, // 현재 로직에서는 미사용, 추후 유효성 검증에 사용 가능
            @Valid @RequestBody ApplicationCreateRequest request) {

        // TODO: Spring Security 등 인증/인가 기능이 구현되면, 실제 로그인한 사용자의 ID를 가져와야 합니다.
        // 예: UserDetails user = (UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        // Integer memberId = user.getId();
        Integer memberId = 1; // 임시로 회원 ID를 1로 하드코딩

        log.info("프로젝트 지원 요청: projectId={}, memberId={}, portfolioId={}, positionId={}",
                projectId, memberId, request.getPortfolioId(), request.getProjectPositionId());

        ApplicationDto createdApplicationDto = applicationService.applyToProject(
                request.getProjectPositionId(),
                memberId,
                request.getPortfolioId(),
                request.getMessage()
        );

        ApplicationCreateResponse response = ApplicationCreateResponse.from(createdApplicationDto);

        log.info("프로젝트 지원 성공: applicationId={}", response.getApplicationId());

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}