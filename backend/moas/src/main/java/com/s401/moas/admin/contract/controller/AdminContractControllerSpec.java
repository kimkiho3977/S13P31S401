package com.s401.moas.admin.contract.controller;

import com.s401.moas.admin.contract.controller.response.ContractListResponse;
import com.s401.moas.admin.contract.controller.response.ContractLogResponse;
import com.s401.moas.admin.contract.controller.response.ContractStatisticsResponse;
import com.s401.moas.contract.controller.response.ContractDetailResponse;
import com.s401.moas.contract.domain.ContractStatus;
import com.s401.moas.global.exception.ErrorResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

@Tag(name = "Admin Contract", description = "관리자 계약 관리 API")
public interface AdminContractControllerSpec {

    @Operation(
            operationId = "01-get-contracts",
            summary = "계약 목록 조회",
            description = "관리자가 전체 계약 목록을 조회합니다. " +
                    "회원 ID/닉네임, 계약 제목으로 검색 가능하며, " +
                    "회원별, 프로젝트별 필터링과 상태별 필터링 및 페이징을 지원합니다. " +
                    "생성일 최신순으로 정렬되어 반환됩니다."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "조회 성공",
                    content = @Content(schema = @Schema(implementation = ContractListResponse.class))
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "잘못된 요청 - errorCode: BAD_REQUEST",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    value = "{\"errorCode\":\"BAD_REQUEST\",\"message\":\"잘못된 요청입니다.\",\"timestamp\":1762067112276}"
                            )
                    )
            ),
            @ApiResponse(
                    responseCode = "401",
                    description = "인증 실패 - errorCode: UNAUTHORIZED",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    value = "{\"errorCode\":\"UNAUTHORIZED\",\"message\":\"인증이 필요합니다.\",\"timestamp\":1762067112276}"
                            )
                    )
            ),
            @ApiResponse(
                    responseCode = "403",
                    description = "관리자 권한 없음 - errorCode: FORBIDDEN",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    value = "{\"errorCode\":\"FORBIDDEN\",\"message\":\"접근 권한이 없습니다.\",\"timestamp\":1762067112276}"
                            )
                    )
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "서버 에러 - errorCode: INTERNAL_SERVER_ERROR",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    value = "{\"errorCode\":\"INTERNAL_SERVER_ERROR\",\"message\":\"서버 내부 오류가 발생했습니다.\",\"timestamp\":1762067112276}"
                            )
                    )
            )
    })
    ResponseEntity<ContractListResponse> getContracts(
            @Parameter(description = "검색 타입 (MEMBER_ID, NICKNAME)", example = "MEMBER_ID")
            @RequestParam(required = false) String searchType,

            @Parameter(description = "검색 키워드 (회원 ID 또는 닉네임)", example = "1234")
            @RequestParam(required = false) String searchKeyword,

            @Parameter(description = "계약 제목 키워드", example = "콘서트")
            @RequestParam(required = false) String title,

            @Parameter(description = "계약 상태", example = "COMPLETED")
            @RequestParam(required = false) ContractStatus status,

            @Parameter(description = "회원 ID (리더 또는 아티스트)", example = "123")
            @RequestParam(required = false) Long memberId,

            @Parameter(description = "프로젝트 ID", example = "456")
            @RequestParam(required = false) Long projectId,

            @Parameter(description = "페이지 번호 (1부터 시작)", example = "1")
            @RequestParam(defaultValue = "1") int page,

            @Parameter(description = "페이지 크기", example = "20")
            @RequestParam(defaultValue = "20") int size
    );

    @Operation(
            operationId = "02-get-contract-statistics",
            summary = "계약 통계 조회",
            description = "계약 상태별 건수를 조회합니다. " +
                    "모든 상태에 대한 건수가 포함되며, 데이터가 없는 상태는 0으로 표시됩니다."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "조회 성공",
                    content = @Content(schema = @Schema(implementation = ContractStatisticsResponse.class))
            ),
            @ApiResponse(
                    responseCode = "401",
                    description = "인증 실패 - errorCode: UNAUTHORIZED",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    value = "{\"errorCode\":\"UNAUTHORIZED\",\"message\":\"인증이 필요합니다.\",\"timestamp\":1762067112276}"
                            )
                    )
            ),
            @ApiResponse(
                    responseCode = "403",
                    description = "관리자 권한 없음 - errorCode: FORBIDDEN",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    value = "{\"errorCode\":\"FORBIDDEN\",\"message\":\"접근 권한이 없습니다.\",\"timestamp\":1762067112276}"
                            )
                    )
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "서버 에러 - errorCode: INTERNAL_SERVER_ERROR",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    value = "{\"errorCode\":\"INTERNAL_SERVER_ERROR\",\"message\":\"서버 내부 오류가 발생했습니다.\",\"timestamp\":1762067112276}"
                            )
                    )
            )
    })
    ResponseEntity<ContractStatisticsResponse> getStatistics();

    @Operation(
            operationId = "03-get-contract-detail",
            summary = "계약 상세 조회",
            description = "특정 계약의 상세 정보를 조회합니다."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "조회 성공",
                    content = @Content(schema = @Schema(implementation = ContractDetailResponse.class))
            ),
            @ApiResponse(
                    responseCode = "401",
                    description = "인증 실패 - errorCode: UNAUTHORIZED",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    value = "{\"errorCode\":\"UNAUTHORIZED\",\"message\":\"인증이 필요합니다.\",\"timestamp\":1762067112276}"
                            )
                    )
            ),
            @ApiResponse(
                    responseCode = "403",
                    description = "관리자 권한 없음 - errorCode: FORBIDDEN",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    value = "{\"errorCode\":\"FORBIDDEN\",\"message\":\"접근 권한이 없습니다.\",\"timestamp\":1762067112276}"
                            )
                    )
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "계약을 찾을 수 없음 - errorCode: CONTRACT_NOT_FOUND",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    value = "{\"errorCode\":\"CONTRACT_NOT_FOUND\",\"message\":\"계약을 찾을 수 없습니다.\",\"timestamp\":1762067112276}"
                            )
                    )
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "서버 에러 - errorCode: INTERNAL_SERVER_ERROR",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    value = "{\"errorCode\":\"INTERNAL_SERVER_ERROR\",\"message\":\"서버 내부 오류가 발생했습니다.\",\"timestamp\":1762067112276}"
                            )
                    )
            )
    })
    ResponseEntity<ContractDetailResponse> getContractDetail(
            @Parameter(description = "계약 ID", example = "123")
            @PathVariable Long contractId
    );

    @Operation(
            operationId = "04-get-contract-logs",
            summary = "계약 이력 조회",
            description = "특정 계약의 모든 변경 이력을 조회합니다. " +
                    "최신순으로 정렬되어 반환됩니다."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "조회 성공",
                    content = @Content(schema = @Schema(implementation = ContractLogResponse.class))
            ),
            @ApiResponse(
                    responseCode = "401",
                    description = "인증 실패 - errorCode: UNAUTHORIZED",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    value = "{\"errorCode\":\"UNAUTHORIZED\",\"message\":\"인증이 필요합니다.\",\"timestamp\":1762067112276}"
                            )
                    )
            ),
            @ApiResponse(
                    responseCode = "403",
                    description = "관리자 권한 없음 - errorCode: FORBIDDEN",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    value = "{\"errorCode\":\"FORBIDDEN\",\"message\":\"접근 권한이 없습니다.\",\"timestamp\":1762067112276}"
                            )
                    )
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "서버 에러 - errorCode: INTERNAL_SERVER_ERROR",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    value = "{\"errorCode\":\"INTERNAL_SERVER_ERROR\",\"message\":\"서버 내부 오류가 발생했습니다.\",\"timestamp\":1762067112276}"
                            )
                    )
            )
    })
    ResponseEntity<ContractLogResponse> getContractLogs(
            @Parameter(description = "계약 ID", example = "123")
            @PathVariable Long contractId
    );
}