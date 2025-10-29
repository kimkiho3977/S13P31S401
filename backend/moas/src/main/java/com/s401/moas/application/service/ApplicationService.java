package com.s401.moas.application.service;

import com.s401.moas.application.domain.ProjectApplication;
import com.s401.moas.application.exception.ApplicationException;
import com.s401.moas.application.repository.ProjectApplicationRepository;
import com.s401.moas.application.service.dto.ApplicationDto;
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

    private void validateDuplicateApplication(Integer projectPositionId, Integer memberId) {
        if (projectApplicationRepository.existsByProjectPositionIdAndMemberIdAndDeletedAtIsNull(projectPositionId, memberId)) {
            throw ApplicationException.alreadyApplied();
        }
    }
}