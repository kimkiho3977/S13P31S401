package com.s401.moas.application.controller.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Builder;
import lombok.Getter;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApplicantListResponse {
    private List<ApplicationSummary> applications;

    @Getter
    @Builder
    public static class ApplicationSummary {
        private Long applicationId;
        private String applicationStatus;
        private LocalDateTime createdAt;
        private String message;
        private Long contractId;
        private String contractStatus;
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