package com.s401.moas.contract.controller;

import com.s401.moas.contract.controller.response.ContractDeclineResponse;
import com.s401.moas.contract.controller.response.ContractDetailResponse;
import com.s401.moas.contract.service.ContractService;
import com.s401.moas.contract.service.dto.ContractDetailDto;
import com.s401.moas.contract.service.dto.ContractStatusUpdateDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/contracts")
@Tag(name = "Contract", description = "계약 관리 API")
@RequiredArgsConstructor
public class ContractController {

    private final ContractService contractService;

    @Operation(summary = "계약서 상세 조회", description = "특정 계약서의 상세 내용을 조회합니다. 계약 참여자(리더, 아티스트)만 조회 가능합니다.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "계약서 조회 성공",
                    content = @Content(schema = @Schema(implementation = ContractDetailResponse.class))), // 성공 스키마 변경
            @ApiResponse(responseCode = "401", description = "인증되지 않은 사용자",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "계약서를 조회할 권한이 없는 경우 (계약 참여자가 아님)",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "계약서가 존재하지 않는 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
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

    @Operation(summary = "계약 거절 (아티스트)", description = "아티스트가 제시된 계약 조건을 거절합니다. 계약 상태가 DECLINED로 변경됩니다.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "계약 거절 성공"),
            @ApiResponse(responseCode = "403", description = "계약 당사자(아티스트)가 아닌 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "계약서가 존재하지 않는 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "대기중(PENDING) 상태가 아닌 계약서를 처리하려는 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @PostMapping("/{contractId}/decline")
    public ResponseEntity<ContractDeclineResponse> declineContract(
            @PathVariable Long contractId) {

        // TODO: Spring Security에서 인증된 사용자(아티스트)의 ID를 가져와야 합니다.
        Integer artistMemberId = 22; // 임시 아티스트 ID

        log.info("==> 계약 거절 요청: contractId={}, artistId={}", contractId, artistMemberId);

        ContractStatusUpdateDto updatedDto = contractService.declineContract(contractId, artistMemberId);
        ContractDeclineResponse response = ContractDeclineResponse.from(updatedDto);

        log.info("<== 계약 거절 성공: contractId={}, newStatus={}", response.getContractId(), response.getStatus());

        return ResponseEntity.ok(response);
    }
}