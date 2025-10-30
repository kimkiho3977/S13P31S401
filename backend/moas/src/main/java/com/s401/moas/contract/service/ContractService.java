package com.s401.moas.contract.service;

import com.s401.moas.application.domain.ProjectApplication;
import com.s401.moas.application.exception.ApplicationException;
import com.s401.moas.application.repository.ProjectApplicationRepository;
import com.s401.moas.contract.domain.Contract;
import com.s401.moas.contract.repository.ContractRepository;
import com.s401.moas.contract.service.dto.ContractOfferResponseDto;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ContractService {

    private final ContractRepository contractRepository;
    private final ProjectApplicationRepository applicationRepository;
    // TODO: Project, ProjectPosition 도메인의 Repository 주입이 필요합니다.
    // private final ProjectRepository projectRepository;

    @Transactional
    public ContractOfferResponseDto offerContract(Long applicationId, Integer leaderMemberId, String title,
                                                  String description, LocalDateTime startAt, LocalDateTime endAt,
                                                  Long totalAmount) {
        // 1. 지원서 조회 (404 Not Found: 없거나 지원자가 취소한 경우)
        ProjectApplication application = applicationRepository.findByIdAndDeletedAtIsNull(applicationId)
                .orElseThrow(ApplicationException::applicationNotFound);

        // 2. 권한 검증: 요청자가 해당 프로젝트의 리더인지 확인 (403 Forbidden)
        // TODO: 아래 로직은 Project, ProjectPosition 엔티티 및 리포지토리가 구현되어야 완성 가능합니다.
        // Project project = findProjectByApplication(application);
        // if (!project.getLeaderId().equals(leaderMemberId)) {
        //     throw ApplicationException.notProjectLeader();
        // }

        // 3. 지원서 상태를 OFFERED로 변경 (내부적으로 409 Conflict 검증 포함)
        application.offer();

        // 4. 계약서 엔티티 생성
        // TODO: 수수료율은 DB나 설정 파일에서 가져오는 로직으로 변경 필요
        BigDecimal feeRate = new BigDecimal("3.5");

        // TODO: projectId는 application -> projectPosition -> project 를 통해 조회해야 함.
        Integer tempProjectId = 1; // 임시 projectId

        Contract newContract = Contract.builder()
                .projectId(tempProjectId)
                .leaderMemberId(leaderMemberId)
                .artistMemberId(application.getMemberId()) // 지원서에서 아티스트 ID 가져오기
                .title(title)
                .description(description)
                .startAt(startAt)
                .endAt(endAt)
                .totalAmount(totalAmount)
                .appliedFeeRate(feeRate)
                .build();

        // 5. 계약서 저장
        Contract savedContract = contractRepository.save(newContract);

        // 6. 결과 DTO 생성 및 반환
        return ContractOfferResponseDto.of(savedContract, application.getId(), application.getStatus());
    }
}