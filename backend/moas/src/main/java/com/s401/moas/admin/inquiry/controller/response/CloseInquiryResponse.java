package com.s401.moas.admin.inquiry.controller.response;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;

import java.time.LocalDateTime;

@Builder
@Schema(description = "문의 종료 응답")
public record CloseInquiryResponse(
        @Schema(description = "문의 ID", example = "1")
        Integer inquiryId,

        @Schema(description = "메시지", example = "문의가 종료되었습니다.")
        String message,
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        @Schema(description = "종료 시각", example = "2025-01-15T12:00:00")
        LocalDateTime closedAt
) {
    public static CloseInquiryResponse of(Integer inquiryId) {
        return CloseInquiryResponse.builder()
                .inquiryId(inquiryId)
                .message("문의가 종료되었습니다.")
                .closedAt(LocalDateTime.now())
                .build();
    }
}
