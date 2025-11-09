package com.s401.moas.application.service;

import com.s401.moas.application.controller.response.ApplicantDetailResponse;
import com.s401.moas.application.controller.response.ApplicantListResponse;
import com.s401.moas.application.domain.ProjectApplication;
import com.s401.moas.application.exception.ApplicationErrorCode;
import com.s401.moas.application.exception.ApplicationException;
import com.s401.moas.application.repository.ProjectApplicationRepository;
import com.s401.moas.application.service.dto.ApplicantDetailBaseDto;
import com.s401.moas.application.service.dto.ApplicationDto;
import com.s401.moas.application.service.dto.ApplicationStatusUpdateDto;
import com.s401.moas.contract.repository.ContractRepository;
import com.s401.moas.member.domain.Member;
import com.s401.moas.member.domain.MemberRole;
import com.s401.moas.member.exception.MemberException;
import com.s401.moas.member.repository.MemberRepository;
import com.s401.moas.portfolio.exception.PortfolioException;
import com.s401.moas.portfolio.repository.PortfolioRepository;
import com.s401.moas.portfolio.service.PortfolioService;
import com.s401.moas.portfolio.service.dto.PortfolioDetailDto;
import com.s401.moas.project.domain.Position;
import com.s401.moas.project.domain.Project;
import com.s401.moas.project.domain.ProjectPosition;
import com.s401.moas.project.exception.ProjectErrorCode;
import com.s401.moas.project.exception.ProjectException;
import com.s401.moas.project.repository.ProjectPositionRepository;
import com.s401.moas.project.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ApplicationService {

    private final ProjectApplicationRepository projectApplicationRepository;
    private final ContractRepository contractRepository;
    private final ProjectPositionRepository projectPositionRepository;
    private final ProjectRepository projectRepository;
    private final MemberRepository memberRepository;
    private final PortfolioRepository portfolioRepository;
    private final PortfolioService portfolioService;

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
        // 1. 지원자 및 포트폴리오 유효성 검증
        Member applicant = memberRepository.findByIdAndDeletedAtIsNull(memberId)
                .orElseThrow(MemberException::memberNotFound);

        // 1-1. 지원 자격 확인 (아티스트 역할)
        if (applicant.getRole() != MemberRole.ARTIST) {
            throw ApplicationException.leaderCannotApply();
        }

        // 1-2. 포트폴리오 소유권 확인
        if (!portfolioRepository.existsByIdAndMemberIdAndDeletedAtIsNull(portfolioId, memberId)) {
            throw PortfolioException.portfolioAccessDenied();
        }

        // 2. 프로젝트 포지션 유효성 검증
        ProjectPosition projectPosition = projectPositionRepository.findById(projectPositionId.longValue()) // projectPositionId가 Integer이므로 Long으로 변환
                .orElseThrow(() -> new ProjectException(ProjectErrorCode.PROJECT_POSITION_NOT_FOUND));

        // 2-1. 포지션 모집 상태 확인 (모집 중인지)
        if (projectPosition.getStatus() != ProjectPosition.PositionStatus.RECRUITING) {
            throw ApplicationException.applicationClosed();
        }

        // 3. 리더 본인 프로젝트 지원 방지
        Project project = projectRepository.findById(projectPosition.getProjectId())
                .orElseThrow();

        if (project.getMemberId().equals(memberId)) {
            throw new ApplicationException(ApplicationErrorCode.LEADER_CANNOT_APPLY);
        }

        // 4. 중복 지원 검증
        validateDuplicateApplication(projectPositionId, memberId);

        // 5. 지원서 생성 및 저장
        ProjectApplication newApplication = ProjectApplication.builder()
                .projectPositionId(projectPositionId)
                .memberId(memberId)
                .portfolioId(portfolioId)
                .message(message)
                .build();

        ProjectApplication savedApplication = projectApplicationRepository.save(newApplication);

        // 6. DTO로 변환하여 반환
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
        // 2-1. 지원서(application)에서 project_position_id를 가져와 ProjectPosition을 조회합니다.
        ProjectPosition projectPosition = projectPositionRepository.findById(application.getProjectPositionId().longValue())
                .orElseThrow(() -> ProjectException.projectPositionNotFound(null)); // 존재하지 않는 포지션에 지원한 경우

        // 2-2. ProjectPosition에서 project_id를 가져와 Project를 조회합니다.
        Project project = projectRepository.findById(projectPosition.getProjectId())
                .orElseThrow(() -> ProjectException.projectNotFound(projectPosition.getProjectId())); // 존재하지 않는 프로젝트에 지원한 경우

        // 2-3. 조회된 프로젝트의 리더 ID와 요청자의 ID를 비교합니다.
        if (!project.getMemberId().equals(leaderMemberId)) {
            throw ApplicationException.notProjectLeader(); // 권한 없음 (403 Forbidden)
        }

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