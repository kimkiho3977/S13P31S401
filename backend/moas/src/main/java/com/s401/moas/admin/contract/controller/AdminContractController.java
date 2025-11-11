package com.s401.moas.admin.contract.controller;

import com.s401.moas.admin.contract.controller.response.ContractListResponse;
import com.s401.moas.admin.contract.controller.response.ContractLogResponse;
import com.s401.moas.admin.contract.controller.response.ContractStatisticsResponse;
import com.s401.moas.admin.contract.service.AdminContractService;
import com.s401.moas.admin.contract.service.dto.ContractListDto;
import com.s401.moas.admin.contract.service.dto.ContractLogDto;
import com.s401.moas.admin.contract.service.dto.ContractStatisticsDto;
import com.s401.moas.contract.controller.response.ContractDetailResponse;
import com.s401.moas.contract.domain.ContractStatus;
import com.s401.moas.contract.service.dto.ContractDetailDto;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin/contracts")
@RequiredArgsConstructor
public class AdminContractController implements AdminContractControllerSpec {

    private final AdminContractService adminContractService;

    @Override
    @GetMapping
    public ResponseEntity<ContractListResponse> getContracts(
            @RequestParam(required = false) String searchType,
            @RequestParam(required = false) String searchKeyword,
            @RequestParam(required = false) String title,
            @RequestParam(required = false) ContractStatus status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Page<ContractListDto> result = adminContractService.getContracts(
                searchType, searchKeyword, title, status, page, size
        );

        ContractListResponse response = ContractListResponse.from(
                result.getContent(),
                result.getTotalElements(),
                result.getTotalPages(),
                page,
                size
        );

        return ResponseEntity.ok(response);
    }

    @Override
    @GetMapping("/statistics")
    public ResponseEntity<ContractStatisticsResponse> getStatistics() {
        ContractStatisticsDto dto = adminContractService.getStatistics();
        ContractStatisticsResponse response = ContractStatisticsResponse.from(dto);
        return ResponseEntity.ok(response);
    }

    @Override
    @GetMapping("/{contractId}")
    public ResponseEntity<ContractDetailResponse> getContractDetail(
            @PathVariable Long contractId
    ) {
        ContractDetailDto dto = adminContractService.getContractDetail(contractId);
        ContractDetailResponse response = ContractDetailResponse.from(dto);
        return ResponseEntity.ok(response);
    }

    @Override
    @GetMapping("/{contractId}/logs")
    public ResponseEntity<ContractLogResponse> getContractLogs(
            @PathVariable Long contractId
    ) {
        List<ContractLogDto> dtos = adminContractService.getContractLogs(contractId);
        ContractLogResponse response = ContractLogResponse.from(dtos);
        return ResponseEntity.ok(response);
    }
}