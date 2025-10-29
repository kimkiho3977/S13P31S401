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

import java.time.LocalDateTime;

/**
 * 포트폴리오 API 컨트롤러
 */
@Slf4j
@RestController
@RequestMapping("/api/portfolios")
@RequiredArgsConstructor
public class PortfolioController {

    private final PortfolioService portfolioService;

    /**
     * 포트폴리오 등록
     */
    @PostMapping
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
