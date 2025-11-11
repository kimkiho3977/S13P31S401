package com.s401.moas.admin.inquiry.service.dto;

import com.s401.moas.admin.inquiry.domain.InquiryStatus;
import lombok.Builder;

import java.time.LocalDateTime;
import java.util.List;

@Builder
public record InquiryDetailDto(
        Integer inquiryId,
        Integer memberId,
        String memberNickname,
        String title,
        String content,
        InquiryStatus status,
        List<FileDto> files,  // ← 공통 FileDto 사용
        List<InquiryCommentDto> comments,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}