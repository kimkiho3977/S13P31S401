package com.s401.moas.member.service.dto;

import com.s401.moas.global.util.PageInfo;
import com.s401.moas.payment.domain.Payment;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class TransactionHistoryDto {
    private final SummaryDto summary;
    private final List<TransactionItemDto> transactions;
    private final PageInfo pagination;

    @Getter
    @Builder
    public static class SummaryDto {
        private final LeaderSummaryDto leaderSummary;
        private final ArtistSummaryDto artistSummary;
    }

    @Getter
    @Builder
    public static class LeaderSummaryDto {
        private final long totalPaymentAmount;
        private final long totalRefundAmount;
        private final long totalAmount;
    }

    @Getter
    @Builder
    public static class ArtistSummaryDto {
        private final long totalAmount;
    }

    @Getter
    @Builder
    public static class TransactionItemDto {
        private final Long transactionId;
        private final String type;
        private final long amount;
        private final String description;
        private final LocalDateTime createdAt;

        public static TransactionItemDto from(Payment payment, String description) {
            return TransactionItemDto.builder()
                    .transactionId(payment.getId())
                    .type(payment.getType().name().toLowerCase())
                    .amount(Math.abs(payment.getAmount()))
                    .description(description)
                    .createdAt(payment.getCreatedAt())
                    .build();
        }
    }
}