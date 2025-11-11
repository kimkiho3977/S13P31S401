package com.s401.moas.admin.inquiry.controller.response;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.s401.moas.admin.inquiry.service.dto.FileDto;
import com.s401.moas.admin.inquiry.service.dto.InquiryCommentDto;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;

import java.time.LocalDateTime;

@Builder
@Schema(description = "댓글 작성 응답")
public record CreateInquiryCommentResponse(
        @Schema(description = "댓글 ID", example = "1")
        Long commentId,

        @Schema(description = "내용", example = "확인해보겠습니다.")
        String content,

        @Schema(description = "첨부파일")
        FileItem file,

        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        @Schema(description = "생성일시", example = "2025-01-15T11:00:00")
        LocalDateTime createdAt
) {
    @Builder
    public record FileItem(
            @Schema(description = "파일 ID", example = "1")
            Long fileId,

            @Schema(description = "원본 파일명", example = "response.pdf")
            String originalFileName,

            @Schema(description = "파일 URL")
            String storedFileUrl,

            @Schema(description = "파일 타입", example = "application/pdf")
            String fileType,

            @Schema(description = "파일 크기 (bytes)", example = "2048000")
            Integer fileSize
    ) {
        public static FileItem from(FileDto dto) {
            return FileItem.builder()
                    .fileId(dto.fileId())
                    .originalFileName(dto.originalFileName())
                    .storedFileUrl(dto.storedFileUrl())
                    .fileType(dto.fileType())
                    .fileSize(dto.fileSize())
                    .build();
        }
    }

    public static CreateInquiryCommentResponse from(InquiryCommentDto dto) {
        FileItem fileItem = null;
        if (dto.file() != null) {
            fileItem = FileItem.from(dto.file());
        }

        return CreateInquiryCommentResponse.builder()
                .commentId(dto.commentId())
                .content(dto.content())
                .file(fileItem)
                .createdAt(dto.createdAt())
                .build();
    }
}