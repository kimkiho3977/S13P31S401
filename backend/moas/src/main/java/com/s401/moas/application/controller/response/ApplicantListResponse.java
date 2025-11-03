package com.s401.moas.application.controller.response;

import lombok.Builder;
import lombok.Getter;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class ApplicantListResponse {
    private List<ApplicationSummary> applications;

    @Getter
    @Builder
    public static class ApplicationSummary {
        private Long applicationId;
        private String applicationStatus;
        private LocalDateTime createdAt;
        private ApplicantInfo applicant;
        private PositionInfo position;
    }

    @Getter
    @Builder
    public static class ApplicantInfo {
        private Integer userId;
        private String nickname;
        private String profileImageUrl;
        private Double averageRating;
        private Integer reviewCount;
    }

    @Getter
    @Builder
    public static class PositionInfo {
        private Integer projectPositionId;
        private String positionName;
        private String positionStatus;
        private Integer headcount;
    }
}