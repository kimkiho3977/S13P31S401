package com.s401.moas.project.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.s401.moas.global.security.SecurityUtil;
import com.s401.moas.project.controller.request.CreateProjectRequest;
import com.s401.moas.project.controller.response.CreateProjectResponse;
import com.s401.moas.project.controller.response.PositionDeletableResponse;
import com.s401.moas.project.controller.response.ProjectListResponse;
import com.s401.moas.project.service.ProjectService;
import com.s401.moas.project.service.dto.ProjectDto;
import com.s401.moas.project.service.dto.ProjectListDto;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api")
@Tag(name = "Project", description = "프로젝트 모집공고 API")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;
    private final ObjectMapper objectMapper;

    @Operation(summary = "프로젝트 목록 조회", description = "프로젝트 모집공고 카드를 페이지네이션, 정렬 및 필터로 조회합니다.")
    @GetMapping("/projects")
    public ResponseEntity<ProjectListResponse> getProjects(
            @RequestParam(required = false) String q,
            @RequestParam(required = false, name = "categoryIds") String categoryIdsCsv,
            @RequestParam(required = false, name = "positionIds") String positionIdsCsv,
            @RequestParam(required = false) String provinceCode,
            @RequestParam(required = false, name = "districtCodes") String districtCodesCsv,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "created") String sort) {
        Integer memberId = null;
        try {
            memberId = SecurityUtil.getCurrentMemberId();
        } catch (Exception ignored) {
            // 비로그인 허용
        }

        int normalizedPage = Math.max(1, page);
        int normalizedSize = Math.min(Math.max(1, size), 100);
        String normalizedSort = switch (sort.toLowerCase()) {
            case "views", "created", "start", "amount" -> sort.toLowerCase();
            default -> "created";
        };

        log.info(
                "프로젝트 목록 조회 요청: page={}, size={}, sort={}, memberId={}, q={}, categoryIds={}, positionIds={}, provinceCode={}, districtCodes={}",
                normalizedPage, normalizedSize, normalizedSort, memberId, q, categoryIdsCsv, positionIdsCsv,
                provinceCode, districtCodesCsv);
        ProjectListDto dto = projectService.getProjectList(
                normalizedPage,
                normalizedSize,
                normalizedSort,
                memberId,
                q,
                categoryIdsCsv,
                positionIdsCsv,
                provinceCode,
                districtCodesCsv);
        return ResponseEntity.ok(ProjectListResponse.from(dto));
    }

    @Operation(summary = "프로젝트 등록", description = "새로운 프로젝트 모집공고를 등록합니다. 파일 업로드를 포함할 수 있습니다.\n" +
            "파일 첨부 등에 대한 원활한 테스트는 postman 사용을 추천합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "프로젝트 등록 성공", content = @Content(schema = @Schema(implementation = CreateProjectResponse.class))),
            @ApiResponse(responseCode = "400", description = "잘못된 요청 (유효성 검증 실패)"),
            @ApiResponse(responseCode = "404", description = "지역 또는 포지션을 찾을 수 없음"),
            @ApiResponse(responseCode = "500", description = "서버 에러")
    })
    @PostMapping("/projects")
    public ResponseEntity<CreateProjectResponse> createProject(
            @RequestPart("data") String data,
            @RequestPart(value = "thumbnail", required = false) MultipartFile thumbnail) throws Exception {
        // JSON 파트 수동 파싱 (클라이언트가 Content-Type을 정확히 지정하지 않아도 동작)
        CreateProjectRequest request = objectMapper.readValue(data, CreateProjectRequest.class);
        log.info("프로젝트 등록 요청 - 제목: {}, 지역코드: {}", request.getTitle(), request.getDistrictCode());

        // thumbnail을 request에 설정
        request.setThumbnail(thumbnail);

        // Authentication 객체에서 JWT 토큰 추출 후 memberId 가져오기
        Integer memberId = SecurityUtil.getCurrentMemberId();

        ProjectDto dto = projectService.createProject(request, memberId);
        CreateProjectResponse response = CreateProjectResponse.from(dto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @Operation(summary = "포지션 삭제 가능 여부 확인", description = "특정 프로젝트 포지션에 지원자가 있는지 확인하여 삭제 가능 여부를 반환합니다.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "삭제 가능 여부 확인 성공", content = @Content(schema = @Schema(implementation = PositionDeletableResponse.class))),
            @ApiResponse(responseCode = "400", description = "잘못된 요청 (프로젝트 소유자가 아님)"),
            @ApiResponse(responseCode = "404", description = "프로젝트 또는 포지션을 찾을 수 없음")
    })
    @GetMapping("/projects/{projectId}/positions/{positionId}/deletable")
    public ResponseEntity<PositionDeletableResponse> checkPositionDeletable(
            @PathVariable Long projectId,
            @PathVariable Long positionId) {
        log.info("포지션 삭제 가능 여부 확인 요청 - projectId: {}, positionId: {}", projectId, positionId);

        try {
            Integer memberId = SecurityUtil.getCurrentMemberId();
            boolean deletable = projectService.isPositionDeletable(projectId, positionId, memberId);

            PositionDeletableResponse response = PositionDeletableResponse.builder()
                    .deletable(deletable)
                    .message(deletable ? null : "해당 포지션에 지원자가 있어 삭제할 수 없습니다.")
                    .build();

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            // 인증 실패 등 예외 발생 시에도 200 OK로 응답하고 deletable: false 반환
            log.warn("포지션 삭제 가능 여부 확인 중 오류 발생 - projectId: {}, positionId: {}, error: {}",
                    projectId, positionId, e.getMessage());

            PositionDeletableResponse response = PositionDeletableResponse.builder()
                    .deletable(false)
                    .message("삭제할 수 없습니다.")
                    .build();

            return ResponseEntity.ok(response);
        }
    }
}
