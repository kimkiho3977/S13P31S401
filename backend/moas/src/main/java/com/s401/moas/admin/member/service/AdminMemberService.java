package com.s401.moas.admin.member.service;

import com.s401.moas.admin.inquiry.domain.InquiryStatus;
import com.s401.moas.admin.inquiry.repository.InquiryRepository;
import com.s401.moas.admin.inquiry.repository.projection.MemberInquiryCountProjection;
import com.s401.moas.admin.member.exception.AdminMemberException;
import com.s401.moas.admin.member.repository.projection.MemberWithStatsProjection;
import com.s401.moas.admin.member.service.dto.MemberListDto;
import com.s401.moas.member.domain.MemberRole;
import com.s401.moas.member.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminMemberService {

    private final MemberRepository memberRepository;
    private final InquiryRepository inquiryRepository;

    public MemberListDto getMembers(String role, String keyword, String order, Integer page, Integer size) {
        // 파라미터 검증
        validateSearchParameters(role, order, page, size);

        // Pageable 생성 (createdAt 기준으로만 정렬)
        Pageable pageable = createPageable(page, size, order);

        // 회원 조회
        MemberRole memberRole = (role != null && !role.isEmpty()) ? MemberRole.valueOf(role) : null;
        Page<MemberWithStatsProjection> projectionPage = memberRepository.findMembersWithStats(memberRole, keyword, pageable);

        // 회원 ID 목록 추출
        List<Integer> memberIds = projectionPage.getContent().stream()
                .map(MemberWithStatsProjection::getId)
                .collect(Collectors.toList());

        // PENDING 문의 개수 배치 조회
        Map<Integer, Long> pendingInquiriesMap = getPendingInquiriesMap(memberIds);

        // DTO 변환
        List<MemberListDto.MemberItemDto> content = projectionPage.getContent().stream()
                .map(projection -> toMemberItemDto(projection, pendingInquiriesMap))
                .collect(Collectors.toList());

        return MemberListDto.builder()
                .content(content)
                .page(page)
                .size(size)
                .totalElements(projectionPage.getTotalElements())
                .totalPages(projectionPage.getTotalPages())
                .build();
    }

    private void validateSearchParameters(String role, String order, Integer page, Integer size) {
        // role 검증
        if (role != null && !role.isEmpty()) {
            try {
                MemberRole.valueOf(role);
            } catch (IllegalArgumentException e) {
                throw AdminMemberException.invalidParameter("role", "LEADER 또는 ARTIST만 가능합니다.");
            }
        }

        // order 검증
        if (!List.of("asc", "desc").contains(order.toLowerCase())) {
            throw AdminMemberException.invalidParameter("order", "asc 또는 desc만 가능합니다.");
        }

        // page 검증
        if (page < 1) {
            throw AdminMemberException.invalidParameter("page", "1 이상이어야 합니다.");
        }

        // size 검증
        if (size < 1 || size > 100) {
            throw AdminMemberException.invalidParameter("size", "1~100 사이의 값이어야 합니다.");
        }
    }

    private Pageable createPageable(Integer page, Integer size, String order) {
        Sort.Direction direction = order.equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC;
        Sort sortBy = Sort.by(direction, "createdAt");
        return PageRequest.of(page - 1, size, sortBy);
    }

    /**
     * 여러 회원의 PENDING 문의 개수를 배치로 조회
     */
    private Map<Integer, Long> getPendingInquiriesMap(List<Integer> memberIds) {
        if (memberIds.isEmpty()) {
            return new HashMap<>();
        }

        List<MemberInquiryCountProjection> results = inquiryRepository.countPendingInquiriesByMemberIds(
                memberIds,
                InquiryStatus.PENDING
        );

        return results.stream()
                .collect(Collectors.toMap(
                        MemberInquiryCountProjection::getMemberId,
                        MemberInquiryCountProjection::getCount
                ));
    }

    /**
     * Projection을 MemberItemDto로 변환
     */
    private MemberListDto.MemberItemDto toMemberItemDto(
            MemberWithStatsProjection projection,
            Map<Integer, Long> pendingInquiriesMap) {

        // PENDING 문의 개수 조회
        Long pendingInquiries = pendingInquiriesMap.getOrDefault(projection.getId(), 0L);

        // 평균 평점 소수점 첫째자리 반올림
        Double averageRating = projection.getAverageRating();
        averageRating = averageRating != null ? Math.round(averageRating * 10.0) / 10.0 : 0.0;

        return MemberListDto.MemberItemDto.builder()
                .id(projection.getId())
                .nickname(projection.getNickname())
                .email(projection.getEmail())
                .role(projection.getRole())
                .profileImageUrl(projection.getProfileImageUrl())
                .createdAt(projection.getCreatedAt())
                .deletedAt(projection.getDeletedAt())
                .stats(MemberListDto.MemberStatsDto.builder()
                        .penaltyScore(projection.getPenaltyScore())
                        .averageRating(averageRating)
                        .reviewCount(projection.getReviewCount().intValue())
                        .pendingInquiries(pendingInquiries.intValue())
                        .build())
                .build();
    }
}