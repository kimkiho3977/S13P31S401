package com.s401.moas.portfolio.controller;

import com.s401.moas.portfolio.controller.request.CreatePortfolioRequest;
import com.s401.moas.portfolio.controller.response.DeletePortfolioResponse;
import com.s401.moas.portfolio.service.dto.PortfolioDto;
import com.s401.moas.portfolio.controller.response.PortfolioResponse;
import com.s401.moas.portfolio.service.PortfolioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;

import java.time.LocalDateTime;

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
                    content = @Content(schema = @Schema(implementation = PortfolioResponse.class))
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
    public ResponseEntity<PortfolioResponse> createPortfolio(
            @Valid @ModelAttribute CreatePortfolioRequest request) {
        log.info("포트폴리오 등록 요청 - 제목: {}, 포지션ID: {}", request.getTitle(), request.getPositionId());

        // TODO: 실제로는 JWT 토큰에서 memberId를 추출해야 함
        Integer memberId = 1; // 임시 값

        PortfolioDto dto = portfolioService.createPortfolio(request, memberId);
        PortfolioResponse response = PortfolioResponse.from(dto);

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

        // TODO: 실제로는 JWT 토큰에서 memberId를 추출해야 함
        Integer memberId = 1; // 임시 값

        LocalDateTime deletedAt = portfolioService.deletePortfolio(portfolioId, memberId);

        DeletePortfolioResponse response = DeletePortfolioResponse.builder()
                .portfolioId(portfolioId)
                .deletedAt(deletedAt)
                .build();

        return ResponseEntity.ok(response);
    }
}
