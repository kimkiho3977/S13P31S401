package com.s401.moas.project.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.s401.moas.global.security.SecurityUtil;
import com.s401.moas.project.controller.response.ProjectListResponse;
import com.s401.moas.project.service.ProjectService;
import com.s401.moas.project.service.dto.ProjectListDto;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api")
@Tag(name = "Project", description = "프로젝트 모집공고 조회 API")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectQueryService;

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
        ProjectListDto dto = projectQueryService.getProjectList(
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
}
