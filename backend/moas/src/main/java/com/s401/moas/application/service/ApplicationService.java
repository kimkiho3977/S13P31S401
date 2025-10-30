package com.s401.moas.application.service;

import com.s401.moas.application.domain.ProjectApplication;
import com.s401.moas.application.exception.ApplicationException;
import com.s401.moas.application.repository.ProjectApplicationRepository;
import com.s401.moas.application.service.dto.ApplicationDto;
import com.s401.moas.application.service.dto.ApplicationStatusUpdateDto;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ApplicationService {

    private final ProjectApplicationRepository projectApplicationRepository;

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
        ProjectApplication application = projectApplicationRepository.findById(applicationId)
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
}