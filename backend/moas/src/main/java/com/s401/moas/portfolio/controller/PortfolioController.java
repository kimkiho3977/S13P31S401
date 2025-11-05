package com.s401.moas.portfolio.controller;

import com.s401.moas.global.security.JWTUtil;
import com.s401.moas.global.security.SecurityUtil;
import com.s401.moas.portfolio.controller.request.CreatePortfolioRequest;
import com.s401.moas.portfolio.controller.request.UpdatePortfolioRequest;
import com.s401.moas.portfolio.controller.response.*;
import com.s401.moas.portfolio.service.dto.PortfolioDetailDto;
import com.s401.moas.portfolio.service.dto.PortfolioDto;
import com.s401.moas.portfolio.service.PortfolioService;
import com.s401.moas.portfolio.service.dto.PortfolioListDto;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 포트폴리오 API 컨트롤러
 */
@Slf4j
@RestController
@RequestMapping("/api/portfolios")
@Tag(name = "Portfolio", description = "포트폴리오 관리 API")
@RequiredArgsConstructor
public class PortfolioController {

    private final PortfolioService portfolioService;

    /**
     * 포트폴리오 등록
     */
    @PostMapping
    @Operation(
            summary = "포트폴리오 등록",
            description = "새로운 포트폴리오를 등록합니다. 파일 업로드를 포함할 수 있습니다.\n" +
                    "파일 첨부 등에 대한 원활한 테스트는 postman 사용을 추천합니다."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "201",
                    description = "포트폴리오 등록 성공",
                    content = @Content(schema = @Schema(implementation = CreatePortfolioResponse.class))
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "잘못된 요청 (유효성 검증 실패)"
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "서버 에러"
            )
    })
    public ResponseEntity<CreatePortfolioResponse> createPortfolio(
            @Valid @ModelAttribute CreatePortfolioRequest request) {
        log.info("포트폴리오 등록 요청 - 제목: {}, 포지션ID: {}", request.getTitle(), request.getPositionId());

        // Authentication 객체에서 JWT 토큰 추출 후 memberId 가져오기
        Integer memberId = SecurityUtil.getCurrentMemberId();


        PortfolioDto dto = portfolioService.createPortfolio(request, memberId);
        CreatePortfolioResponse response = CreatePortfolioResponse.from(dto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    /**
     * 포트폴리오 삭제 (Soft Delete)
     */
    @DeleteMapping("/{portfolioId}")
    @Operation(
            summary = "포트폴리오 삭제",
            description = "포트폴리오를 소프트 삭제합니다. 실제 데이터는 삭제되지 않고 deleted_at이 기록됩니다."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "포트폴리오 삭제 성공",
                    content = @Content(schema = @Schema(implementation = DeletePortfolioResponse.class))
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "포트폴리오를 찾을 수 없음"
            ),
            @ApiResponse(
                    responseCode = "403",
                    description = "삭제 권한 없음"
            )
    })
    public ResponseEntity<DeletePortfolioResponse> deletePortfolio(
            @PathVariable Long portfolioId) {
        log.info("포트폴리오 삭제 요청 - ID: {}", portfolioId);

        Integer memberId = SecurityUtil.getCurrentMemberId();

        LocalDateTime deletedAt = portfolioService.deletePortfolio(portfolioId, memberId);

        DeletePortfolioResponse response = DeletePortfolioResponse.builder()
                .portfolioId(portfolioId)
                .deletedAt(deletedAt)
                .build();

        return ResponseEntity.ok(response);
    }

    /**
     * 포트폴리오 수정
     * 기존 포트폴리오를 soft delete하고 새로운 버전을 생성
     */
    @Operation(
            summary = "포트폴리오 수정",
            description = "기존 포트폴리오를 소프트 삭제하고 수정된 내용으로 새로운 포트폴리오를 생성합니다. 기존 이미지/파일은 재사용하고 새로운 것만 업로드합니다."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "포트폴리오 수정 성공",
                    content = @Content(schema = @Schema(implementation = UpdatePortfolioResponse.class))
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "잘못된 요청 (유효성 검증 실패, 잘못된 시퀀스 형식 등)"
            ),
            @ApiResponse(
                    responseCode = "403",
                    description = "수정 권한 없음"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "포트폴리오를 찾을 수 없음"
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "서버 내부 오류 (파일 업로드 실패 등)"
            )
    })
    @PutMapping("/{portfolioId}")
    public ResponseEntity<UpdatePortfolioResponse> updatePortfolio(
            @PathVariable Long portfolioId,
            @Valid @ModelAttribute UpdatePortfolioRequest request) {
        log.info("포트폴리오 수정 요청 - ID: {}, 제목: {}", portfolioId, request.getTitle());

        Integer memberId = SecurityUtil.getCurrentMemberId();


        PortfolioDto dto = portfolioService.updatePortfolio(portfolioId, request, memberId);

        UpdatePortfolioResponse response = UpdatePortfolioResponse.builder()
                .portfolioId(dto.getPortfolioId())
                .title(dto.getTitle())
                .thumbnailImageUrl(dto.getThumbnailImageUrl())
                .imageCount(dto.getImageCount())
                .fileCount(dto.getFileCount())
                .createdAt(dto.getCreatedAt())
                .build();

        return ResponseEntity.ok(response);
    }

    /**
     * 내 포트폴리오 목록 조회
     */
    @GetMapping("/me")
    @Operation(
            summary = "내 포트폴리오 목록 조회",
            description = "현재 로그인한 사용자의 포트폴리오 목록을 조회합니다. 삭제되지 않은 포트폴리오만 반환됩니다."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "포트폴리오 목록 조회 성공",
                    content = @Content(schema = @Schema(implementation = GetMyPortfoliosResponse.class))
            ),
            @ApiResponse(
                    responseCode = "401",
                    description = "인증 실패"
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "서버 내부 오류"
            )
    })
    public ResponseEntity<GetMyPortfoliosResponse> getMyPortfolios() {
        log.info("내 포트폴리오 목록 조회 요청");

        // Authentication 객체에서 JWT 토큰 추출 후 memberId 가져오기
        Integer memberId = SecurityUtil.getCurrentMemberId();


        List<PortfolioListDto> portfolioList = portfolioService.getMyPortfolios(memberId);
        GetMyPortfoliosResponse response = GetMyPortfoliosResponse.from(portfolioList);

        return ResponseEntity.ok(response);
    }

    /**
     * 포트폴리오 상세 조회
     */
    @GetMapping("/{portfolioId}")
    @Operation(
            summary = "포트폴리오 상세 조회",
            description = "포트폴리오의 상세 정보를 조회합니다. 이미지 목록, 첨부파일 목록을 포함합니다."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "포트폴리오 상세 조회 성공",
                    content = @Content(schema = @Schema(implementation = GetPortfolioDetailResponse.class))
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "포트폴리오를 찾을 수 없음"
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "서버 내부 오류"
            )
    })
    public ResponseEntity<GetPortfolioDetailResponse> getPortfolioDetail(
            @PathVariable Long portfolioId) {
        log.info("포트폴리오 상세 조회 요청 - ID: {}", portfolioId);

        PortfolioDetailDto dto = portfolioService.getPortfolioDetail(portfolioId);
        GetPortfolioDetailResponse response = GetPortfolioDetailResponse.from(dto);

        return ResponseEntity.ok(response);
    }

    /**
     * 특정 포지션의 내 포트폴리오 조회
     */
    @GetMapping("/me/position")
    @Operation(
            summary = "특정 포지션의 내 포트폴리오 조회",
            description = "현재 로그인한 사용자의 포트폴리오 중 특정 포지션에 해당하는 포트폴리오를 조회합니다."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "포트폴리오 조회 성공",
                    content = @Content(schema = @Schema(implementation = GetMyPortfolioByPositionResponse.class))
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "잘못된 요청 (positionId 누락)"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "해당 포지션에 대한 포트폴리오가 없습니다."
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "서버 내부 오류"
            )
    })
    public ResponseEntity<GetMyPortfolioByPositionResponse> getMyPortfolioByPosition(
            @RequestParam(required = true) Integer positionId) {
        log.info("특정 포지션의 내 포트폴리오 조회 요청 - positionId: {}", positionId);

        Integer memberId = SecurityUtil.getCurrentMemberId();


        PortfolioListDto dto = portfolioService.getMyPortfolioByPosition(memberId, positionId);
        GetMyPortfolioByPositionResponse response = GetMyPortfolioByPositionResponse.from(dto);

        return ResponseEntity.ok(response);
    }
}
