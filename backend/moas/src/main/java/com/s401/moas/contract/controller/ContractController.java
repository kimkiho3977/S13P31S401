package com.s401.moas.contract.controller;

import com.s401.moas.contract.controller.response.ContractDetailResponse;
import com.s401.moas.contract.service.ContractService;
import com.s401.moas.contract.service.dto.ContractDetailDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/contracts")
@Tag(name = "Contract", description = "계약 관리 API")
@RequiredArgsConstructor
public class ContractController {

    private final ContractService contractService;

    @Operation(summary = "계약서 상세 조회", description = "특정 계약서의 상세 내용을 조회합니다. 계약 참여자(리더, 아티스트)만 조회 가능합니다.")
    @ApiResponse(responseCode = "200", description = "계약서 조회 성공")
    // TODO: 401, 403, 404 등 ErrorResponse Swagger 어노테이션 추가
    @GetMapping("/{contractId}")
    public ResponseEntity<ContractDetailResponse> getContractDetails(@PathVariable Long contractId) {
        // TODO: Spring Security에서 인증된 사용자 ID 가져오기
        Integer memberId = 1; // 임시 사용자 ID

        log.info("계약서 상세 조회 요청: contractId={}, memberId={}", contractId, memberId);

        ContractDetailDto dto = contractService.getContractDetails(contractId, memberId);
        ContractDetailResponse response = ContractDetailResponse.from(dto);

        log.info("계약서 상세 조회 성공: contractId={}", contractId);

        return ResponseEntity.ok(response);
    }
}