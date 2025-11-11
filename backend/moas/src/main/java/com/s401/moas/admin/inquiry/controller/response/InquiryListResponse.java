package com.s401.moas.admin.inquiry.controller.response;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.s401.moas.global.util.PageInfo;
import com.s401.moas.admin.inquiry.domain.InquiryStatus;
import com.s401.moas.admin.inquiry.service.dto.InquiryDto;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import org.springframework.data.domain.Page;

import java.time.LocalDateTime;
import java.util.List;

@Builder
@Schema(description = "문의 목록 응답")
public record InquiryListResponse(
        @Schema(description = "문의 목록")
        List<InquiryItem> inquiries,

        @Schema(description = "페이징 정보")
        PageInfo pageInfo
) {
    @Builder
    public record InquiryItem(
            @Schema(description = "문의 ID", example = "1")
            Integer inquiryId,

            @Schema(description = "제목", example = "결제 관련 문의드립니다")
            String title,

            @Schema(description = "문의 상태", example = "PENDING")
            InquiryStatus status,

            @Schema(description = "댓글 개수", example = "3")
            Long commentCount,

            @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
            @Schema(description = "생성일시", example = "2025-01-15T10:30:00")
            LocalDateTime createdAt
    ) {
    }

    public static InquiryListResponse from(Page<InquiryDto> page) {
        List<InquiryItem> items = page.getContent().stream()
                .map(dto -> InquiryItem.builder()
                        .inquiryId(dto.inquiryId())
                        .title(dto.title())
                        .status(dto.status())
                        .commentCount(dto.commentCount())
                        .createdAt(dto.createdAt())
                        .build())
                .toList();

        PageInfo pageInfo = PageInfo.builder()
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .build();

        return InquiryListResponse.builder()
                .inquiries(items)
                .pageInfo(pageInfo)
                .build();
    }
}
