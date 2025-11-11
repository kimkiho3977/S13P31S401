package com.s401.moas.admin.inquiry.controller.response;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.s401.moas.admin.inquiry.domain.InquiryStatus;
import com.s401.moas.admin.inquiry.service.dto.InquiryDto;
import com.s401.moas.global.util.PageInfo;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.domain.Page;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 문의 목록 응답 DTO
 */
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InquiryListResponse {
    private List<InquiryItem> inquiries;
    private PageInfo pageInfo;

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class InquiryItem {
        private Integer inquiryId;
        private String title;
        private InquiryStatus status;
        private Long commentCount;

        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime createdAt;
    }

    public static InquiryListResponse from(Page<InquiryDto> page) {
        List<InquiryItem> items = page.getContent().stream()
                .map(dto -> InquiryItem.builder()
                        .inquiryId(dto.getInquiryId())
                        .title(dto.getTitle())
                        .status(dto.getStatus())
                        .commentCount(dto.getCommentCount())
                        .createdAt(dto.getCreatedAt())
                        .build())
                .collect(Collectors.toList());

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