package com.s401.moas.admin.inquiry.service.dto;

import lombok.Builder;

@Builder
public record FileDto(
        Long fileId,
        String originalFileName,
        String storedFileUrl,
        String fileType,
        Integer fileSize
) {
}