package com.s401.moas.payment.repository;
import com.s401.moas.member.service.dto.TransactionHistoryDto;
import com.s401.moas.payment.domain.Payment;
import com.s401.moas.payment.domain.PaymentStatus;
import com.s401.moas.payment.domain.PaymentType;
import com.s401.moas.payment.repository.projection.PaymentProjection;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    List<Payment> findByOrderId(String id);

    /**
     * 특정 회원의 거래 내역과 관련 계약 제목을 함께 페이징하여 조회합니다.
     */
    @Query(value = "SELECT new com.s401.moas.member.service.dto.TransactionHistoryDto$TransactionItemDto(" +
            "    p.id, p.type, p.amount, c.title, p.createdAt" +
            ") " +
            "FROM Payment p " +
            "JOIN Order o ON p.orderId = o.id " +
            "JOIN Contract c ON o.contractId = c.id " +
            "WHERE p.memberId = :memberId AND p.status != 'FAILED'",
            countQuery = "SELECT COUNT(p) FROM Payment p " +
                    "WHERE p.memberId = :memberId AND p.status != 'FAILED'")
    Page<TransactionHistoryDto.TransactionItemDto> findTransactionItemsByMemberId(@Param("memberId") Integer memberId, Pageable pageable);

    /**
     * 특정 회원의 거래 유형별 총 금액 합계를 조회합니다.
     */
    @Query("SELECT p.type as type, SUM(p.amount) as totalAmount " +
            "FROM Payment p " +
            "WHERE p.memberId = :memberId AND p.status = 'COMPLETED' " +
            "GROUP BY p.type")
    List<Map<String, Object>> findTotalAmountByType(@Param("memberId") Integer memberId);

    /**
     * [단일 쿼리 + JPQL Projection]
     * Payment와 Order를 명시적으로 조인하고, 결과를 PaymentProjection DTO로 직접 매핑합니다.
     */
    @Query(value = """
        SELECT new com.s401.moas.payment.repository.projection.PaymentProjection(
            p.id, p.type, p.status, p.amount, 
            p.createdAt, p.completedAt, p.memberId,
            o.id, o.contractId, o.status, o.memberId)
        FROM Payment p, Order o 
        WHERE p.orderId = o.id 
        AND (:types IS NULL OR p.type IN :types)
        AND (:statuses IS NULL OR p.status IN :statuses)
        AND (:startDate IS NULL OR p.createdAt >= :startDate)
        AND (:endDate IS NULL OR p.createdAt <= :endDate)
        AND (:orderId IS NULL OR o.id = :orderId)
        AND (:contractId IS NULL OR o.contractId = :contractId)
        AND (:memberId IS NULL 
             OR p.memberId = :memberId 
             OR o.memberId = :memberId)
        ORDER BY p.createdAt DESC
    """)
    Page<PaymentProjection> findFilteredPaymentsProjection(
            @Param("types") List<PaymentType> types,
            @Param("statuses") List<PaymentStatus> statuses,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            @Param("orderId") String orderId,
            @Param("contractId") Long contractId,
            @Param("memberId") Integer memberId,
            Pageable pageable);
}