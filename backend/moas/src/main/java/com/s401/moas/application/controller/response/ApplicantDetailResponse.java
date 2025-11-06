package com.s401.moas.application.controller.response;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Builder;
import lombok.Getter;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class ApplicantDetailResponse {
    private Long applicationId;
    private String applicationStatus;

    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime createdAt;
    private String message;
    private ApplicantListResponse.ApplicantInfo applicant; // 목록 DTO 재사용
    private ApplicantListResponse.PositionInfo position; // 목록 DTO 재사용
    private PortfolioDetail portfolio;

    @Getter
    @Builder
    public static class PortfolioDetail {
        private Long portfolioId;
        private Integer positionId;
        private String positionName;
        private Integer categoryId;
        private String categoryName;
        private String title;
        private String description;
        private String thumbnailImageUrl;
        private List<ImageItem> images;
        private List<FileItem> files;
    }

    @Getter
    @Builder
    public static class ImageItem {
        private Long imageId;
        private String imageUrl;
        private Integer imageOrder;
    }

    @Getter
    @Builder
    public static class FileItem {
        private Long fileId;
        private String originalFileName;
        private String storedFileUrl;
    }
}