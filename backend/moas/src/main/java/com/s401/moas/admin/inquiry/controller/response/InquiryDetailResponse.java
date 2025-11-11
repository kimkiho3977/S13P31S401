package com.s401.moas.admin.inquiry.controller.response;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.s401.moas.admin.inquiry.domain.InquiryStatus;
import com.s401.moas.admin.inquiry.service.dto.FileDto;
import com.s401.moas.admin.inquiry.service.dto.InquiryDetailDto;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;

import java.time.LocalDateTime;
import java.util.List;

@Builder
@Schema(description = "문의 상세 응답")
public record InquiryDetailResponse(
        @Schema(description = "문의 ID", example = "1")
        Integer inquiryId,

        @Schema(description = "작성자 닉네임", example = "홍길동")
        String memberNickname,

        @Schema(description = "제목", example = "결제 관련 문의드립니다")
        String title,

        @Schema(description = "내용", example = "결제 진행 중 오류가 발생했습니다.")
        String content,

        @Schema(description = "문의 상태", example = "ANSWERED")
        InquiryStatus status,

        @Schema(description = "첨부파일 목록")
        List<FileItem> files,

        @Schema(description = "댓글 목록")
        List<CommentItem> comments,

        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        @Schema(description = "생성일시", example = "2025-01-15T10:30:00")
        LocalDateTime createdAt,

        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        @Schema(description = "수정일시", example = "2025-01-15T11:00:00")
        LocalDateTime updatedAt
) {
    @Builder
    public record FileItem(
            @Schema(description = "파일 ID", example = "1")
            Long fileId,

            @Schema(description = "원본 파일명", example = "screenshot.png")
            String originalFileName,

            @Schema(description = "파일 URL")
            String storedFileUrl,

            @Schema(description = "파일 타입", example = "image/png")
            String fileType,

            @Schema(description = "파일 크기 (bytes)", example = "1024000")
            Integer fileSize
    ) {
        // FileDto에서 변환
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

    @Builder
    public record CommentItem(
            @Schema(description = "댓글 ID", example = "1")
            Long commentId,

            @Schema(description = "작성자 회원 ID (회원 댓글인 경우)", example = "123")
            Integer memberId,

            @Schema(description = "작성자 닉네임 (회원 댓글인 경우)", example = "홍길동")
            String memberNickname,

            @Schema(description = "작성자 관리자 ID (관리자 댓글인 경우)", example = "1")
            Integer adminId,

            @Schema(description = "작성자 관리자명 (관리자 댓글인 경우)", example = "관리자")
            String adminName,

            @Schema(description = "댓글 내용", example = "확인해보겠습니다.")
            String content,

            @Schema(description = "첨부파일")
            FileItem file,

            @Schema(description = "생성일시", example = "2025-01-15T11:00:00")
            LocalDateTime createdAt
    ) {
    }

    public static InquiryDetailResponse from(InquiryDetailDto dto) {
        List<FileItem> files = dto.files().stream()
                .map(FileItem::from)  // ← 공통 변환 메서드 사용
                .toList();

        List<CommentItem> comments = dto.comments().stream()
                .map(comment -> {
                    FileItem fileItem = null;
                    if (comment.file() != null) {
                        fileItem = FileItem.from(comment.file());  // ← 공통 변환
                    }

                    return CommentItem.builder()
                            .commentId(comment.commentId())
                            .memberId(comment.memberId())
                            .memberNickname(comment.memberNickname())
                            .adminId(comment.adminId())
                            .adminName(comment.adminName())
                            .content(comment.content())
                            .file(fileItem)
                            .createdAt(comment.createdAt())
                            .build();
                })
                .toList();

        return InquiryDetailResponse.builder()
                .inquiryId(dto.inquiryId())
                .memberNickname(dto.memberNickname())
                .title(dto.title())
                .content(dto.content())
                .status(dto.status())
                .files(files)
                .comments(comments)
                .createdAt(dto.createdAt())
                .updatedAt(dto.updatedAt())
                .build();
    }
}