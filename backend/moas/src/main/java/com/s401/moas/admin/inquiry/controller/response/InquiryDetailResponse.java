package com.s401.moas.admin.inquiry.controller.response;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.s401.moas.admin.inquiry.domain.InquiryStatus;
import com.s401.moas.admin.inquiry.service.dto.FileDto;
import com.s401.moas.admin.inquiry.service.dto.InquiryCommentDto;
import com.s401.moas.admin.inquiry.service.dto.InquiryDetailDto;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 문의 상세 응답 DTO
 */
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InquiryDetailResponse {
    private Integer inquiryId;
    private String memberNickname;
    private String title;
    private String content;
    private InquiryStatus status;
    private List<FileItem> files;
    private List<CommentItem> comments;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime createdAt;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime updatedAt;

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class FileItem {
        private Long fileId;
        private String originalFileName;
        private String storedFileUrl;
        private String fileType;
        private Integer fileSize;

        public static FileItem from(FileDto dto) {
            return FileItem.builder()
                    .fileId(dto.getFileId())
                    .originalFileName(dto.getOriginalFileName())
                    .storedFileUrl(dto.getStoredFileUrl())
                    .fileType(dto.getFileType())
                    .fileSize(dto.getFileSize())
                    .build();
        }
    }

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CommentItem {
        private Long commentId;
        private Integer memberId;
        private String memberNickname;
        private Integer adminId;
        private String adminName;
        private String content;
        private FileItem file;

        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime createdAt;
    }

    public static InquiryDetailResponse from(InquiryDetailDto dto) {
        List<FileItem> files = dto.getFiles().stream()
                .map(FileItem::from)
                .collect(Collectors.toList());

        List<CommentItem> comments = dto.getComments().stream()
                .map(comment -> {
                    FileItem fileItem = null;
                    if (comment.getFile() != null) {
                        fileItem = FileItem.from(comment.getFile());
                    }

                    return CommentItem.builder()
                            .commentId(comment.getCommentId())
                            .memberId(comment.getMemberId())
                            .memberNickname(comment.getMemberNickname())
                            .adminId(comment.getAdminId())
                            .adminName(comment.getAdminName())
                            .content(comment.getContent())
                            .file(fileItem)
                            .createdAt(comment.getCreatedAt())
                            .build();
                })
                .collect(Collectors.toList());

        return InquiryDetailResponse.builder()
                .inquiryId(dto.getInquiryId())
                .memberNickname(dto.getMemberNickname())
                .title(dto.getTitle())
                .content(dto.getContent())
                .status(dto.getStatus())
                .files(files)
                .comments(comments)
                .createdAt(dto.getCreatedAt())
                .updatedAt(dto.getUpdatedAt())
                .build();
    }
}