package com.s401.moas.project.service;

import java.io.IOException;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.s401.moas.application.repository.ProjectApplicationRepository;
import com.s401.moas.global.exception.ResourceNotFoundException;
import com.s401.moas.global.security.SecurityUtil;
import com.s401.moas.global.service.S3Service;
import com.s401.moas.member.domain.MemberRole;
import com.s401.moas.member.exception.MemberException;
import com.s401.moas.project.controller.request.CreateProjectRequest;
import com.s401.moas.project.domain.Project;
import com.s401.moas.project.domain.ProjectPosition;
import com.s401.moas.project.repository.PositionRepository;
import com.s401.moas.project.repository.ProjectPositionRepository;
import com.s401.moas.project.repository.ProjectRepository;
import com.s401.moas.project.service.dto.ProjectDto;
import com.s401.moas.project.service.dto.ProjectListDto;
import com.s401.moas.region.domain.District;
import com.s401.moas.region.repository.DistrictRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final ProjectPositionRepository projectPositionRepository;
    private final DistrictRepository districtRepository;
    private final PositionRepository positionRepository;
    private final ProjectApplicationRepository projectApplicationRepository;
    private final S3Service s3Service;

    public ProjectListDto getProjectList(int page, int size, String sort, Integer currentMemberId,
            String q,
            String categoryIdsCsv,
            String positionIdsCsv,
            String provinceCode,
            String districtCodesCsv) {
        List<Integer> categoryIds = parseCsvToIntList(categoryIdsCsv);
        List<Integer> positionIds = parseCsvToIntList(positionIdsCsv);
        List<String> districtCodes = parseCsvToStringList(districtCodesCsv);

        long total = projectRepository.countAllWithFilters(q, categoryIds, positionIds, provinceCode,
                districtCodes);

        Pageable pageable = PageRequest.of(page - 1, size);
        List<ProjectRepository.ProjectRow> rows;

        switch (sort.toLowerCase()) {
            case "views" -> rows = projectRepository.findProjectsViews(
                    currentMemberId, q, categoryIds, positionIds, provinceCode, districtCodes, pageable);
            case "start" -> rows = projectRepository.findProjectsStart(
                    currentMemberId, q, categoryIds, positionIds, provinceCode, districtCodes, pageable);
            case "amount" -> rows = projectRepository.findProjectsAmount(
                    currentMemberId, q, categoryIds, positionIds, provinceCode, districtCodes, pageable);
            default -> rows = projectRepository.findProjectsCreated(
                    currentMemberId, q, categoryIds, positionIds, provinceCode, districtCodes, pageable);
        }

        Map<Long, List<ProjectListDto.PositionBriefDto>> posMap = findPositionsByProjectIds(
                rows.stream().map(ProjectRepository.ProjectRow::getId).collect(Collectors.toSet()));

        List<ProjectListDto.ProjectItemDto> items = rows.stream().map(r -> {
            boolean isOnline = (r.getProvinceCode() == null && r.getDistrictCode() == null);
            return ProjectListDto.ProjectItemDto.builder()
                    .id(r.getId())
                    .title(r.getTitle())
                    .summary(r.getSummary())
                    .thumbnailUrl(r.getThumbnailUrl())
                    .isOnline(isOnline)
                    .provinceCode(isOnline ? null : r.getProvinceCode())
                    .province(isOnline ? null : r.getProvince())
                    .districtCode(isOnline ? null : r.getDistrictCode())
                    .district(isOnline ? null : r.getDistrict())
                    .startAt(r.getStartAt())
                    .endAt(r.getEndAt())
                    .positions(posMap.getOrDefault(r.getId(), List.of()))
                    .totalBudget(r.getTotalBudget())
                    .viewCount(r.getViewCount())
                    .createdAt(r.getCreatedAt())
                    .updatedAt(r.getUpdatedAt())
                    .bookmarked(Boolean.TRUE.equals(r.getBookmarked()))
                    .build();
        }).toList();

        return ProjectListDto.builder()
                .page(page)
                .size(size)
                .total(total)
                .items(items)
                .build();
    }

    private static List<Integer> parseCsvToIntList(String csv) {
        if (csv == null || csv.isBlank())
            return List.of();
        return Arrays.stream(csv.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .map(Integer::valueOf)
                .collect(Collectors.toList());
    }

    private static List<String> parseCsvToStringList(String csv) {
        if (csv == null || csv.isBlank())
            return List.of();
        return Arrays.stream(csv.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toList());
    }

    /**
     * 프로젝트 등록
     */
    @Transactional
    public ProjectDto createProject(CreateProjectRequest request, Integer memberId) {
        try {
            // 0. 권한 검증: 리더만 등록 가능 (SecurityContext에서 권한 확인)
            Authentication authentication = SecurityUtil.getAuthentication();
            String role = authentication.getAuthorities().stream()
                    .findFirst()
                    .map(a -> a.getAuthority())
                    .orElse("");
            if (!MemberRole.LEADER.name().equals(role)) {
                throw MemberException.invalidMemberRole();
            }

            // 1. District 조회 및 검증
            District district = districtRepository.findByCode(request.getDistrictCode())
                    .orElseThrow(() -> new ResourceNotFoundException("지역", request.getDistrictCode()));

            // 2. Position 검증
            for (CreateProjectRequest.PositionRequest positionRequest : request.getPositions()) {
                if (!positionRepository.existsById(positionRequest.getPositionId())) {
                    throw new ResourceNotFoundException("포지션", positionRequest.getPositionId());
                }
            }

            // 3. 썸네일 업로드 (있는 경우)
            String thumbnailUrl = null;
            if (request.getThumbnail() != null && !request.getThumbnail().isEmpty()) {
                thumbnailUrl = uploadThumbnail(request.getThumbnail());
            }

            // 4. Project 생성 및 저장
            Project project = Project.builder()
                    .memberId(memberId)
                    .districtId(district.getId())
                    .title(request.getTitle())
                    .description(request.getDescription())
                    .summary(request.getSummary())
                    .startAt(request.getStartAt())
                    .endAt(request.getEndAt())
                    .applyDeadline(request.getApplyDeadline())
                    .thumbnailUrl(thumbnailUrl)
                    .viewCount(0)
                    .build();

            Project savedProject = projectRepository.save(project);

            // 5. ProjectPosition 생성 및 저장
            for (CreateProjectRequest.PositionRequest positionRequest : request.getPositions()) {
                ProjectPosition projectPosition = ProjectPosition.builder()
                        .projectId(savedProject.getId())
                        .positionId(positionRequest.getPositionId())
                        .budget(positionRequest.getBudget())
                        .status(ProjectPosition.PositionStatus.RECRUITING)
                        .build();

                projectPositionRepository.save(projectPosition);
            }

            // 6. DTO 변환 및 반환
            return ProjectDto.builder()
                    .projectId(savedProject.getId())
                    .title(savedProject.getTitle())
                    .summary(savedProject.getSummary())
                    .thumbnailUrl(savedProject.getThumbnailUrl())
                    .positionCount(request.getPositions().size())
                    .createdAt(savedProject.getCreatedAt())
                    .build();

        } catch (IOException e) {
            log.error("프로젝트 등록 중 파일 업로드 오류 발생", e);
            throw new RuntimeException("파일 업로드에 실패했습니다.", e);
        }
    }

    /**
     * 썸네일 업로드
     */
    private String uploadThumbnail(MultipartFile thumbnailFile) throws IOException {
        return s3Service.upload(thumbnailFile, "project/thumbnails");
    }

    /**
     * 프로젝트별 포지션 정보 조회
     */
    private Map<Long, List<ProjectListDto.PositionBriefDto>> findPositionsByProjectIds(
            java.util.Collection<Long> projectIds) {
        if (projectIds == null || projectIds.isEmpty()) {
            return Map.of();
        }

        List<Object[]> results = projectRepository.findPositionsByProjectIdsRaw(projectIds);
        Map<Long, List<ProjectListDto.PositionBriefDto>> map = new HashMap<>();

        for (Object[] row : results) {
            Long projectId = ((Number) row[0]).longValue();
            String categoryName = (String) row[1];
            String positionName = (String) row[2];
            Long budget = row[3] != null ? ((Number) row[3]).longValue() : null;

            ProjectListDto.PositionBriefDto brief = ProjectListDto.PositionBriefDto.builder()
                    .categoryName(categoryName)
                    .positionName(positionName)
                    .budget(budget)
                    .build();

            map.computeIfAbsent(projectId, k -> new java.util.ArrayList<>()).add(brief);
        }

        return map;
    }

    /**
     * 포지션 삭제 가능 여부 확인
     * 
     * @param projectId  프로젝트 ID
     * @param positionId 프로젝트 포지션 ID
     * @param memberId   회원 ID (프로젝트 소유권 확인용)
     * @return 삭제 가능하면 true, 불가능하면 false
     */
    @Transactional(readOnly = true)
    public boolean isPositionDeletable(Long projectId, Long positionId, Integer memberId) {
        // 1. 프로젝트 존재 확인
        Project project = projectRepository.findById(projectId).orElse(null);
        if (project == null) {
            return false; // 프로젝트가 없으면 삭제 불가능
        }

        // 2. 프로젝트 소유권 확인
        if (!project.getMemberId().equals(memberId)) {
            return false; // 소유자가 아니면 삭제 불가능
        }

        // 3. 프로젝트 포지션 존재 확인
        ProjectPosition projectPosition = projectPositionRepository.findById(positionId).orElse(null);
        if (projectPosition == null) {
            return false; // 포지션이 없으면 삭제 불가능
        }

        // 4. 포지션이 해당 프로젝트에 속하는지 확인
        if (!projectPosition.getProjectId().equals(projectId)) {
            return false; // 해당 프로젝트의 포지션이 아니면 삭제 불가능
        }

        // 5. 해당 포지션에 삭제되지 않은 PENDING 또는 OFFERED 상태의 지원서 존재 여부 확인
        // PENDING, OFFERED 상태의 지원서가 있으면 삭제 불가능
        // ProjectPosition.id는 Long 타입, ProjectApplication.projectPositionId는 Integer 타입
        List<com.s401.moas.application.domain.ApplicationStatus> blockingStatuses = List.of(
                com.s401.moas.application.domain.ApplicationStatus.PENDING,
                com.s401.moas.application.domain.ApplicationStatus.OFFERED);

        boolean hasBlockingApplications = projectApplicationRepository
                .existsByProjectPositionIdAndStatusInAndDeletedAtIsNull(
                        positionId.intValue(), blockingStatuses);

        // 6. PENDING 또는 OFFERED 상태의 지원서가 없으면 삭제 가능(true), 있으면 삭제 불가능(false)
        return !hasBlockingApplications;
    }
}
