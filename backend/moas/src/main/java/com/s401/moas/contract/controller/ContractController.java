package com.s401.moas.contract.controller;

import com.s401.moas.contract.controller.request.ContractAcceptRequest;
import com.s401.moas.contract.controller.request.ContractFinalizeRequest;
import com.s401.moas.contract.controller.request.ContractUpdateRequest;
import com.s401.moas.contract.controller.response.*;
import com.s401.moas.contract.service.ContractService;
import com.s401.moas.contract.service.dto.ContractDetailDto;
import com.s401.moas.contract.service.dto.ContractFinalizeResponseDto;
import com.s401.moas.contract.service.dto.ContractStatusUpdateDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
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

    @Operation(summary = "수정 계약서 재제시 (리더)", description = "리더가 거절(DECLINED)된 계약을 수정하여 다시 제안합니다. 계약 상태가 PENDING으로 변경됩니다.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "계약 재제시 성공"),
            @ApiResponse(responseCode = "403", description = "프로젝트 리더가 아닌 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "계약서가 존재하지 않는 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "거절(DECLINED) 상태가 아닌 계약서를 수정하려는 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @PutMapping("/{contractId}")
    public ResponseEntity<ContractUpdateResponse> reofferContract(
            @PathVariable Long contractId,
            @Valid @RequestBody ContractUpdateRequest request) {

        // TODO: Spring Security에서 인증된 사용자(리더)의 ID를 가져와야 합니다.
        Integer leaderMemberId = 2; // 임시 리더 ID

        log.info("수정 계약 재제시 요청: contractId={}, leaderId={}", contractId, leaderMemberId);

        ContractStatusUpdateDto updatedDto = contractService.reofferContract(contractId, leaderMemberId, request);
        ContractUpdateResponse response = ContractUpdateResponse.from(updatedDto);

        log.info("수정 계약 재제시 성공: contractId={}, newStatus={}", response.getContractId(), response.getStatus());

        return ResponseEntity.ok(response);
    }

    @Operation(summary = "계약 제안 철회 (리더)", description = "리더가 PENDING 또는 DECLINED 상태의 계약 제안을 철회합니다. 계약 상태가 WITHDRAWN으로 변경됩니다.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "계약 제안 철회 성공"),
            @ApiResponse(responseCode = "403", description = "프로젝트 리더가 아닌 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "계약서가 존재하지 않는 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "철회 불가능한 상태의 계약서인 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @PostMapping("/{contractId}/withdraw")
    public ResponseEntity<ContractUpdateResponse> withdrawContract(
            @PathVariable Long contractId) {

        // TODO: Spring Security에서 인증된 사용자(리더)의 ID를 가져와야 합니다.
        Integer leaderMemberId = 2; // 임시 리더 ID

        log.info("계약 제안 철회 요청: contractId={}, leaderId={}", contractId, leaderMemberId);

        ContractStatusUpdateDto updatedDto = contractService.withdrawContract(contractId, leaderMemberId);
        // ContractUpdateResponse를 재사용하여 응답 DTO 생성
        ContractUpdateResponse response = ContractUpdateResponse.from(updatedDto);

        log.info("계약 제안 철회 성공: contractId={}, newStatus={}", response.getContractId(), response.getStatus());

        return ResponseEntity.ok(response);
    }

    @Operation(summary = "EIP-712 서명 데이터 조회", description = "계약서 서명을 위한 EIP-712 구조화된 데이터를 조회합니다.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "서명 데이터 조회 성공"),
            @ApiResponse(responseCode = "403", description = "계약 참여자가 아닌 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "계약서가 존재하지 않는 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @GetMapping("/{contractId}/signature-data")
    public ResponseEntity<TypedDataResponse> getSignatureData(@PathVariable Long contractId) {
        // TODO: Spring Security에서 인증된 사용자 ID 가져오기
        Integer memberId = 1; // 임시 사용자 ID

        log.info("EIP-712 서명 데이터 요청: contractId={}, memberId={}", contractId, memberId);

        TypedDataResponse response = contractService.getSignatureData(contractId, memberId);

        log.info("EIP-712 서명 데이터 제공 성공: contractId={}", contractId);

        return ResponseEntity.ok(response);
    }

    @Operation(summary = "계약 수락 (아티스트)", description = "아티스트가 제시된 계약에 동의하고 전자 서명을 제출합니다. 계약 상태가 ARTIST_SIGNED로 변경됩니다.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "계약 수락 성공"),
            @ApiResponse(responseCode = "400", description = "서명값이 누락된 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "계약 당사자(아티스트)가 아닌 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "계약서가 존재하지 않는 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "대기중(PENDING) 상태가 아닌 계약서를 수락하려는 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @PostMapping("/{contractId}/accept")
    public ResponseEntity<ContractAcceptResponse> acceptContract(
            @PathVariable Long contractId,
            @Valid @RequestBody ContractAcceptRequest request) {

        // TODO: Spring Security에서 인증된 사용자(아티스트)의 ID를 가져와야 합니다.
        Integer artistMemberId = 22; // 임시 아티스트 ID

        log.info("계약 수락 요청: contractId={}, artistId={}", contractId, artistMemberId);

        ContractStatusUpdateDto updatedDto = contractService.acceptContract(
                contractId,
                artistMemberId,
                request.getArtistSignature()
        );
        ContractAcceptResponse response = ContractAcceptResponse.from(updatedDto);

        log.info("계약 수락 성공: contractId={}, newStatus={}", response.getContractId(), response.getStatus());

        return ResponseEntity.ok(response);
    }

    @Operation(summary = "계약 체결 및 결제 요청 (리더)", description = "리더가 아티스트가 수락한 계약에 최종 서명하고 결제를 시작합니다.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "서명 완료 및 결제 준비 성공"),
            @ApiResponse(responseCode = "403", description = "프로젝트 리더가 아닌 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "계약서가 존재하지 않는 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "아티스트가 수락한(ARTIST_SIGNED) 상태가 아닌 경우",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @PostMapping("/{contractId}/finalize")
    public ResponseEntity<ContractFinalizeResponse> finalizeContract(
            @PathVariable Long contractId,
            @Valid @RequestBody ContractFinalizeRequest request) {

        // TODO: Spring Security에서 인증된 사용자(리더)의 ID를 가져와야 합니다.
        Integer leaderMemberId = 2; // 임시 리더 ID

        log.info("계약 체결 요청: contractId={}, leaderId={}", contractId, leaderMemberId);

        ContractFinalizeResponseDto responseDto = contractService.finalizeContract(
                contractId,
                leaderMemberId,
                request.getLeaderSignature()
        );
        ContractFinalizeResponse response = ContractFinalizeResponse.from(responseDto);

        log.info("계약 체결 및 결제 준비 성공: contractId={}, newStatus={}", response.getContractId(), response.getStatus());

        return ResponseEntity.ok(response);
    }
}