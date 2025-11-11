package com.s401.moas.admin.inquiry.service.dto;

import com.s401.moas.admin.inquiry.domain.InquiryStatus;
import lombok.Builder;

import java.time.LocalDateTime;

@Builder
public record InquiryDto(
        Integer inquiryId,
        Integer memberId,
        String title,
        InquiryStatus status,
        long commentCount,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
