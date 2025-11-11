package com.s401.moas.admin.inquiry.controller.response;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.s401.moas.admin.inquiry.domain.InquiryStatus;
import com.s401.moas.admin.inquiry.service.dto.InquiryDto;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;

import java.time.LocalDateTime;

@Builder
@Schema(description = "문의 작성 응답")
public record CreateInquiryResponse(
        @Schema(description = "문의 ID", example = "1")
        Integer inquiryId,

        @Schema(description = "제목", example = "결제 관련 문의드립니다")
        String title,

        @Schema(description = "문의 상태", example = "PENDING")
        InquiryStatus status,

        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        @Schema(description = "생성일시", example = "2025-01-15T10:30:00")
        LocalDateTime createdAt
) {
    public static CreateInquiryResponse from(InquiryDto dto) {
        return CreateInquiryResponse.builder()
                .inquiryId(dto.inquiryId())
                .title(dto.title())
                .status(dto.status())
                .createdAt(dto.createdAt())
                .build();
    }
}
