package com.s401.moas.payment.repository;
import com.s401.moas.member.service.dto.TransactionHistoryDto;
import com.s401.moas.payment.domain.Payment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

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
}