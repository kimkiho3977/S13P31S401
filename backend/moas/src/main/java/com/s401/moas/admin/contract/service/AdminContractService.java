package com.s401.moas.admin.contract.service;

import com.s401.moas.admin.contract.service.dto.ContractListDto;
import com.s401.moas.admin.contract.service.dto.ContractLogDto;
import com.s401.moas.admin.contract.service.dto.ContractStatisticsDto;
import com.s401.moas.contract.domain.Contract;
import com.s401.moas.contract.domain.ContractStatus;
import com.s401.moas.contract.exception.ContractException;
import com.s401.moas.contract.repository.ActionLogRepository;
import com.s401.moas.contract.repository.ContractRepository;
import com.s401.moas.contract.service.dto.ContractDetailDto;
import com.s401.moas.contract.service.ContractService;  // 추가
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@Slf4j
public class AdminContractService {

    private final ContractRepository contractRepository;
    private final ActionLogRepository actionLogRepository;
    private final ContractService contractService;  // 추가

    /**
     * 계약 목록 조회 (검색, 필터, 페이징)
     */
    public Page<ContractListDto> getContracts(
            String searchType,
            String searchKeyword,
            String title,
            ContractStatus status,
            Long memberId,      // 추가
            Long projectId,     // 추가
            int page,
            int size
    ) {
        Pageable pageable = PageRequest.of(page - 1, size);

        return contractRepository.findAllContractsForAdmin(
                status,
                title,
                searchType,
                searchKeyword,
                memberId,      // 추가
                projectId,     // 추가
                pageable
        );
    }

    /**
     * 계약 통계 조회 (상태별 건수)
     */
    public ContractStatisticsDto getStatistics() {
        List<Object[]> results = contractRepository.countByStatusForAdmin();

        Map<ContractStatus, Long> statusCounts = results.stream()
                .collect(Collectors.toMap(
                        row -> (ContractStatus) row[0],
                        row -> (Long) row[1]
                ));

        Arrays.stream(ContractStatus.values())
                .forEach(status -> statusCounts.putIfAbsent(status, 0L));

        return new ContractStatisticsDto(statusCounts);
    }

    public ContractDetailDto getContractDetail(Long contractId) {
        // 1. 먼저 Contract 엔티티가 있는지 확인
        Contract contract = contractRepository.findById(contractId)
                .orElseThrow(() -> new IllegalArgumentException("Contract 엔티티 자체가 없습니다: " + contractId));

        log.info("Contract 엔티티 조회 성공: id={}, title={}", contract.getId(), contract.getTitle());

        // 2. JPQL 프로젝션 쿼리 시도
        Optional<ContractDetailDto> result = contractRepository.findContractDetailForAdmin(contractId);

        if (result.isEmpty()) {
            log.error("JPQL 프로젝션 쿼리 실패! contractId={}", contractId);
            log.error("Contract 데이터: projectId={}, leaderId={}, artistId={}",
                    contract.getProjectId(), contract.getLeaderMemberId(), contract.getArtistMemberId());
        }

        return result.orElseThrow(ContractException::contractNotFound);
    }

    /**
     * 계약 이력 조회
     */
    public List<ContractLogDto> getContractLogs(Long contractId) {
        return actionLogRepository.findContractLogs(contractId);
    }
}