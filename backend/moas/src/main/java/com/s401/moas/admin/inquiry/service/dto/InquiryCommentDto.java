package com.s401.moas.admin.inquiry.service.dto;

import lombok.Builder;

import java.time.LocalDateTime;

@Builder
public record InquiryCommentDto(
        Long commentId,
        Integer memberId,
        String memberNickname,
        Integer adminId,
        String adminName,
        String content,
        FileDto file,  // ← 공통 FileDto 사용
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}