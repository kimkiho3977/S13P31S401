package com.s401.moas.review.service;

import com.s401.moas.contract.domain.Contract;
import com.s401.moas.contract.repository.ContractRepository;
import com.s401.moas.review.domain.Review;
import com.s401.moas.review.repository.ReviewRepository;
import com.s401.moas.review.service.dto.ReviewListDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReviewService {
    
    private final ReviewRepository reviewRepository;
    private final ContractRepository contractRepository;
    
    public ReviewListDto getMyReviews(Integer memberId, String type, int page, int size) {
        int normalizedPage = Math.max(1, page);
        int normalizedSize = Math.min(Math.max(1, size), 100);
        Pageable pageable = PageRequest.of(normalizedPage - 1, normalizedSize);
        
        Page<Review> reviewPage;
        if ("sent".equals(type)) {
            // 작성한 리뷰
            reviewPage = reviewRepository.findByReviewerMemberIdOrderByCreatedAtDesc(memberId, pageable);
        } else {
            // 받은 리뷰 (기본값)
            reviewPage = reviewRepository.findByRevieweeMemberIdOrderByCreatedAtDesc(memberId, pageable);
        }
        
        // Contract 정보를 한 번에 조회 (N+1 문제 방지)
        List<Review> reviews = reviewPage.getContent();
        Set<Long> contractIds = reviews.stream()
                .map(Review::getContractId)
                .collect(Collectors.toSet());
        
        Map<Long, Contract> contractMap = contractRepository.findAllById(contractIds)
                .stream()
                .collect(Collectors.toMap(Contract::getId, contract -> contract));
        
        // 평균 평점 계산
        Double averageRating;
        if ("sent".equals(type)) {
            // 작성한 리뷰의 평균 평점 (일반적으로는 필요 없지만 일관성을 위해)
            averageRating = reviewRepository.calculateAverageRatingByReviewerMemberId(memberId);
        } else {
            // 받은 리뷰의 평균 평점
            averageRating = reviewRepository.calculateAverageRatingByRevieweeMemberId(memberId);
        }
        
        // 소수점 첫째 자리까지 반올림
        if (averageRating != null) {
            averageRating = Math.round(averageRating * 10.0) / 10.0;
        } else {
            averageRating = 0.0;
        }
        
        return ReviewListDto.from(reviewPage, normalizedPage, normalizedSize, contractMap, averageRating);
    }
}

