package com.s401.moas.application.service;

import com.s401.moas.application.controller.response.ApplicantDetailResponse;
import com.s401.moas.application.controller.response.ApplicantListResponse;
import com.s401.moas.application.domain.ProjectApplication;
import com.s401.moas.application.exception.ApplicationException;
import com.s401.moas.application.repository.ProjectApplicationRepository;
import com.s401.moas.application.service.dto.ApplicationDto;
import com.s401.moas.application.service.dto.ApplicationStatusUpdateDto;
import com.s401.moas.contract.domain.Contract;
import com.s401.moas.contract.repository.ContractRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ApplicationService {

    private final ProjectApplicationRepository projectApplicationRepository;
    private final ContractRepository contractRepository;

    /**
     * 프로젝트에 지원합니다.
     *
     * @param projectPositionId 지원할 프로젝트 직무 ID
     * @param memberId          지원하는 회원 ID
     * @param portfolioId       제출할 포트폴리오 ID
     * @param message           지원 메시지
     * @return 생성된 지원 정보 DTO
     */
    @Transactional
    public ApplicationDto applyToProject(Integer projectPositionId, Integer memberId, Long portfolioId, String message) {
        // 1. 중복 지원 검증 (409 Conflict)
        validateDuplicateApplication(projectPositionId, memberId);

        // TODO: 2. 프로젝트, 포트폴리오 유효성 및 권한 검증
        // 예시: 프로젝트 리더 본인 지원 방지 (403 Forbidden)
        // if (isLeaderOfProject(memberId, projectId)) {
        //     throw ApplicationException.leaderCannotApply();
        // }

        // 3. 지원서 엔티티 생성
        ProjectApplication newApplication = ProjectApplication.builder()
                .projectPositionId(projectPositionId)
                .memberId(memberId)
                .portfolioId(portfolioId)
                .message(message)
                .build();

        // 4. 지원서 저장
        ProjectApplication savedApplication = projectApplicationRepository.save(newApplication);

        // 5. DTO로 변환하여 반환
        return ApplicationDto.from(savedApplication);
    }

    /**
     * 프로젝트 지원을 취소합니다. (Soft Delete)
     *
     * @param applicationId 취소할 지원서 ID
     * @param memberId      요청한 회원 ID (권한 검증용)
     */
    @Transactional
    public void cancelApplication(Long applicationId, Integer memberId) {
        // 1. 지원서 조회 (404 Not Found: 없거나 이미 취소된 경우)
        ProjectApplication application = projectApplicationRepository.findByIdAndDeletedAtIsNull(applicationId)
                .orElseThrow(ApplicationException::applicationNotFound);

        // 2. 지원서 소유권 확인 (403 Forbidden)
        if (!application.getMemberId().equals(memberId)) {
            throw ApplicationException.applicationAccessDenied();
        }

        // 3. 엔티티의 비즈니스 메서드 호출 (상태 변경 및 409 Conflict 검증)
        application.cancel();

        // @Transactional에 의해 메서드 종료 시 Dirty Checking으로 UPDATE 쿼리 자동 실행
    }

    private void validateDuplicateApplication(Integer projectPositionId, Integer memberId) {
        if (projectApplicationRepository.existsByProjectPositionIdAndMemberIdAndDeletedAtIsNull(projectPositionId, memberId)) {
            throw ApplicationException.alreadyApplied();
        }
    }

    /**
     * 프로젝트 리더가 지원서를 거절합니다.
     *
     * @param applicationId 거절할 지원서 ID
     * @param leaderMemberId 요청한 회원 ID (프로젝트 리더)
     * @return 상태가 변경된 지원 정보 DTO
     */
    @Transactional
    public ApplicationStatusUpdateDto rejectApplication(Long applicationId, Integer leaderMemberId) {
        // 1. 지원서 조회 (404 Not Found)
        ProjectApplication application = projectApplicationRepository.findByIdAndDeletedAtIsNull(applicationId)
                .orElseThrow(ApplicationException::applicationNotFound);

        // 2. 권한 검증: 요청자가 해당 프로젝트의 리더인지 확인 (403 Forbidden)
        // TODO: 아래 로직은 Project, ProjectPosition 엔티티 및 리포지토리가 구현되어야 완성 가능합니다.
        // Project project = findProjectByApplication(application);
        // if (!project.getLeaderId().equals(leaderMemberId)) {
        //     throw ApplicationException.notProjectLeader();
        // }

        // 3. 엔티티의 비즈니스 메서드 호출 (상태 변경 및 409 Conflict 검증)
        application.reject();

        return ApplicationStatusUpdateDto.from(application);
    }

    /**
     * 지원자 목록 조회 (다른 도메인 데이터는 더미로 제공)
     */
    public ApplicantListResponse getApplicantList(Integer projectId, Integer leaderMemberId) {
        // 1. 리더 권한 검증 (실제로는 Project 도메인이 필요)
        // TODO: Project 도메인 구현 후, 실제 프로젝트 존재 여부 및 리더 권한 검증 로직 추가
        if (projectId != 42 || !leaderMemberId.equals(2)) { // 임시 하드코딩 검증
            // throw ApplicationException.notProjectLeader();
        }

        // 2. 실제 DB에서 지원서 목록 조회 (이것만 진짜 데이터)
        // projectId로 조회하는 메서드가 없으므로, 임시로 findAll() 사용. 실제로는 findByProjectId...로 변경해야 함.
        List<ProjectApplication> applications = projectApplicationRepository.findAll();

        Map<Integer, Contract> contractMap = contractRepository.findAll().stream()
                .collect(Collectors.toMap(Contract::getArtistMemberId, c -> c));

        // 3. TODO: [수정 필요] DTO로 변환하면서, 없는 데이터는 더미 데이터로 채워 넣기
        List<ApplicantListResponse.ApplicationSummary> summaries = applications.stream()
                .map(app -> {
                    // ApplicantInfo DTO 생성 (더미 데이터)
                    ApplicantListResponse.ApplicantInfo applicantInfo = ApplicantListResponse.ApplicantInfo.builder()
                            .userId(app.getMemberId())
                            .nickname("더미 지원자 " + app.getMemberId())
                            .profileImageUrl("https://s3.bucket/profiles/dummy_user.jpg")
                            .averageRating(4.5)
                            .reviewCount(10)
                            .build();

                    // PositionInfo DTO 생성 (더미 데이터)
                    ApplicantListResponse.PositionInfo positionInfo = ApplicantListResponse.PositionInfo.builder()
                            .projectPositionId(app.getProjectPositionId())
                            .positionName("더미 포지션")
                            .positionStatus("RECRUITING")
                            .headcount(3)
                            .build();

                    // 계약 정보 찾기
                    Contract contract = contractMap.get(app.getMemberId());

                    return ApplicantListResponse.ApplicationSummary.builder()
                            .applicationId(app.getId())
                            .applicationStatus(app.getStatus().name())
                            .createdAt(app.getCreatedAt())
                            .message(app.getMessage())
                            .contractId(contract != null ? contract.getId() : null)
                            .contractStatus(contract != null ? contract.getStatus().name() : null)
                            .applicant(applicantInfo)
                            .position(positionInfo)
                            .build();
                }).collect(Collectors.toList());

        return ApplicantListResponse.builder().applications(summaries).build();
    }

    /**
     * 지원자 상세 조회 (다른 도메인 데이터는 더미로 제공)
     */
    public ApplicantDetailResponse getApplicantDetail(Long applicationId, Integer leaderMemberId) {
        // 1. 실제 DB에서 지원서 조회 (이것만 진짜 데이터)
        ProjectApplication application = projectApplicationRepository.findByIdAndDeletedAtIsNull(applicationId)
                .orElseThrow(ApplicationException::applicationNotFound);

        // 2. 리더 권한 검증 (실제로는 Project 도메인이 필요)
        // TODO: Project 도메인 구현 후, 실제 리더 권한 검증 로직 추가

        // 3. TODO: [수정 필요] DTO로 변환하면서, 없는 데이터는 더미 데이터로 채워 넣기

        // ApplicantInfo (더미)
        ApplicantListResponse.ApplicantInfo applicantInfo = ApplicantListResponse.ApplicantInfo.builder()
                .userId(application.getMemberId())
                .nickname("더미 지원자 " + application.getMemberId())
                .profileImageUrl("https://s3.bucket/profiles/dummy_user.jpg")
                .averageRating(4.5)
                .reviewCount(10)
                .build();

        // PositionInfo (더미)
        ApplicantListResponse.PositionInfo positionInfo = ApplicantListResponse.PositionInfo.builder()
                .projectPositionId(application.getProjectPositionId())
                .positionName("더미 포지션")
                .positionStatus("RECRUITING")
                .headcount(3)
                .build();

        // PortfolioDetail (더미)
        ApplicantDetailResponse.PortfolioDetail portfolioDetail = ApplicantDetailResponse.PortfolioDetail.builder()
                .portfolioId(application.getPortfolioId())
                .positionId(1)
                .positionName("UI/UX 디자이너 (더미)")
                .categoryId(1)
                .categoryName("디자인 (더미)")
                .title("더미 포트폴리오 제목")
                .description("이것은 더미 포트폴리오 상세 설명입니다.")
                .thumbnailImageUrl("https://s3.example.com/portfolios/dummy/thumbnail.jpg")
                .images(List.of(
                        ApplicantDetailResponse.ImageItem.builder().imageId(1L).imageUrl(".../image1.jpg").imageOrder(1).build(),
                        ApplicantDetailResponse.ImageItem.builder().imageId(2L).imageUrl(".../image2.jpg").imageOrder(2).build()
                ))
                .files(List.of(
                        ApplicantDetailResponse.FileItem.builder().fileId(1L).originalFileName("dummy.pdf").storedFileUrl(".../dummy.pdf").build()
                ))
                .build();

        return ApplicantDetailResponse.builder()
                .applicationId(application.getId())
                .applicationStatus(application.getStatus().name())
                .createdAt(application.getCreatedAt())
                .message(application.getMessage())
                .applicant(applicantInfo)
                .position(positionInfo)
                .portfolio(portfolioDetail)
                .build();
    }
}