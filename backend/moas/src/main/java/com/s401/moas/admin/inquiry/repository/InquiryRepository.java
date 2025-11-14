package com.s401.moas.admin.inquiry.repository;

import com.s401.moas.admin.inquiry.domain.Inquiry;
import com.s401.moas.admin.inquiry.domain.InquiryStatus;
import com.s401.moas.admin.inquiry.repository.projection.MemberInquiryCountProjection;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface InquiryRepository extends JpaRepository<Inquiry, Integer> {

    /**
     * 회원의 문의 목록 조회 (페이징)
     */
    Page<Inquiry> findByMemberIdOrderByCreatedAtDesc(Integer memberId, Pageable pageable);

    /**
     * 회원의 문의 검색 (제목 또는 내용에 키워드 포함)
     */
    @Query("SELECT i FROM Inquiry i WHERE i.memberId = :memberId " +
            "AND (i.title LIKE %:keyword% OR i.content LIKE %:keyword%) " +
            "ORDER BY i.createdAt DESC")
    Page<Inquiry> searchByMemberIdAndKeyword(
            @Param("memberId") Integer memberId,
            @Param("keyword") String keyword,
            Pageable pageable
    );

    /**
     * 전체 문의 목록 조회 (관리자용)
     */
    Page<Inquiry> findAllByOrderByCreatedAtDesc(Pageable pageable);

    /**
     * 전체 문의 검색 (관리자용)
     */
    @Query("SELECT i FROM Inquiry i WHERE i.title LIKE %:keyword% OR i.content LIKE %:keyword% " +
            "ORDER BY i.createdAt DESC")
    Page<Inquiry> searchByKeyword(@Param("keyword") String keyword, Pageable pageable);

    /**
     * 상태별 문의 목록 조회 (관리자용)
     */
    Page<Inquiry> findByStatusOrderByCreatedAtDesc(InquiryStatus status, Pageable pageable);

    /**
     * 특정 회원의 PENDING 상태 문의 개수 조회
     */
    //Long countByMemberIdAndStatus(Integer memberId, InquiryStatus status);

    /**
     * 여러 회원의 PENDING 상태 문의 개수를 배치로 조회 (Projection 사용)
     */
    @Query("SELECT i.memberId AS memberId, COUNT(i) AS count FROM Inquiry i " +
            "WHERE i.memberId IN :memberIds AND i.status = :status " +
            "GROUP BY i.memberId")
    List<MemberInquiryCountProjection> countPendingInquiriesByMemberIds(
            @Param("memberIds") Iterable<Integer> memberIds,
            @Param("status") InquiryStatus status
    );
}
