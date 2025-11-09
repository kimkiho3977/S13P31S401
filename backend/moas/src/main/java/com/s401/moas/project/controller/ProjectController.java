package com.s401.moas.project.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.ErrorResponse;

import com.fasterxml.jackson.databind.ObjectMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import com.s401.moas.global.security.SecurityUtil;
import com.s401.moas.project.controller.request.CreateProjectRequest;
import com.s401.moas.project.controller.request.UpdateProjectRequest;
import com.s401.moas.project.controller.response.CreateProjectResponse;
import com.s401.moas.project.controller.response.PositionDeletableResponse;
import com.s401.moas.project.controller.response.ProjectBookmarkResponse;
import com.s401.moas.project.controller.response.ProjectListResponse;
import com.s401.moas.project.controller.response.UpdateProjectResponse;
import com.s401.moas.project.service.ProjectService;
import com.s401.moas.project.service.dto.ProjectDto;
import com.s401.moas.project.service.dto.ProjectListDto;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api")
@Tag(name = "Project", description = "프로젝트 관리 API")
@RequiredArgsConstructor
public class ProjectController implements ProjectControllerSpec {

    private final ProjectService projectService;
    private final ObjectMapper objectMapper;

    @GetMapping("/projects")
    @Override
    public ResponseEntity<ProjectListResponse> getProjects(
            @RequestParam(required = false) String q,
            @RequestParam(required = false, name = "categoryIds") String categoryIdsCsv,
            @RequestParam(required = false, name = "positionIds") String positionIdsCsv,
            @RequestParam(required = false) String provinceCode,
            @RequestParam(required = false, name = "districtCodes") String districtCodesCsv,
            @RequestParam(required = false) String status,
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
                "프로젝트 목록 조회 요청: page={}, size={}, sort={}, status={}, memberId={}, q={}, categoryIds={}, positionIds={}, provinceCode={}, districtCodes={}",
                normalizedPage, normalizedSize, normalizedSort, status, memberId, q, categoryIdsCsv, positionIdsCsv,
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
                districtCodesCsv,
                status);
        return ResponseEntity.ok(ProjectListResponse.from(dto));
    }

    @PostMapping("/projects")
    @Override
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

    @GetMapping("/projects/{projectId}/positions/{positionId}/deletable")
    @Override
    public ResponseEntity<PositionDeletableResponse> checkPositionDeletable(
            @PathVariable Long projectId,
            @PathVariable Long positionId) {
        log.info("포지션 삭제 가능 여부 확인 요청 - projectId: {}, positionId: {}", projectId, positionId);

        Integer memberId = SecurityUtil.getCurrentMemberId();
        boolean deletable = projectService.isPositionDeletable(projectId, positionId, memberId);

        PositionDeletableResponse response = PositionDeletableResponse.builder()
                .deletable(deletable)
                .message(deletable ? "삭제 가능합니다." : "해당 포지션에 지원자가 있어 삭제할 수 없습니다.")
                .build();

        return ResponseEntity.ok(response);
    }

    @GetMapping("/projects/me")
    @Override
    public ResponseEntity<ProjectListResponse> getMyProjects(
            @RequestParam(required = false) String q,
            @RequestParam(required = false, name = "categoryIds") String categoryIdsCsv,
            @RequestParam(required = false, name = "positionIds") String positionIdsCsv,
            @RequestParam(required = false) String provinceCode,
            @RequestParam(required = false, name = "districtCodes") String districtCodesCsv,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "created") String sort) {
        Integer memberId = SecurityUtil.getCurrentMemberId();

        int normalizedPage = Math.max(1, page);
        int normalizedSize = Math.min(Math.max(1, size), 100);
        String normalizedSort = switch (sort.toLowerCase()) {
            case "views", "created", "start", "amount" -> sort.toLowerCase();
            default -> "created";
        };

        log.info(
                "자신이 등록한 프로젝트 목록 조회 요청: page={}, size={}, sort={}, memberId={}, q={}, categoryIds={}, positionIds={}, provinceCode={}, districtCodes={}",
                normalizedPage, normalizedSize, normalizedSort, memberId, q, categoryIdsCsv, positionIdsCsv,
                provinceCode, districtCodesCsv);

        ProjectListDto dto = projectService.getMyProjectList(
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

    @PatchMapping(value = "/projects/{projectId}", consumes = "multipart/form-data")
    @Override
    public ResponseEntity<UpdateProjectResponse> updateProject(
            @PathVariable Long projectId,
            @RequestPart("data") String data,
            @RequestPart(value = "thumbnail", required = false) MultipartFile thumbnail) throws Exception {
        // JSON 파트 수동 파싱
        UpdateProjectRequest request = objectMapper.readValue(data, UpdateProjectRequest.class);
        log.info("프로젝트 수정 요청 - projectId: {}, 제목: {}", projectId, request.getTitle());

        // thumbnail을 request에 설정
        request.setThumbnail(thumbnail);

        // Authentication 객체에서 JWT 토큰 추출 후 memberId 가져오기
        Integer memberId = SecurityUtil.getCurrentMemberId();

        UpdateProjectResponse response = projectService.updateProject(projectId, request, memberId);

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/projects/{projectId}")
    @Override
    public ResponseEntity<Void> deleteProject(@PathVariable Long projectId) {
        log.info("프로젝트 삭제 요청 - projectId: {}", projectId);

        // Authentication 객체에서 JWT 토큰 추출 후 memberId 가져오기
        Integer memberId = SecurityUtil.getCurrentMemberId();

        projectService.deleteProject(projectId, memberId);

        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "프로젝트 북마크 등록", description = "아티스트가 마음에 드는 프로젝트를 북마크합니다.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "북마크 등록 성공",
                    content = @Content(schema = @Schema(implementation = ProjectBookmarkResponse.class))),
            @ApiResponse(responseCode = "401", description = "인증되지 않은 사용자",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "프로젝트를 찾을 수 없는 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "이미 북마크한 프로젝트인 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @PostMapping("/projects/{projectId}/bookmarks")
    public ResponseEntity<ProjectBookmarkResponse> bookmarkProject(@PathVariable Long projectId) {
        log.info("프로젝트 북마크 등록 요청 - projectId: {}", projectId);

        Integer memberId = SecurityUtil.getCurrentMemberId();

        com.s401.moas.project.domain.ProjectBookmark bookmark = 
                projectService.bookmarkProject(projectId, memberId);

        ProjectBookmarkResponse response = ProjectBookmarkResponse.of(
                bookmark.getMemberId(),
                bookmark.getProjectId().longValue(),
                bookmark.getCreatedAt()
        );

        log.info("프로젝트 북마크 등록 성공 - projectId: {}, memberId: {}", projectId, memberId);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
