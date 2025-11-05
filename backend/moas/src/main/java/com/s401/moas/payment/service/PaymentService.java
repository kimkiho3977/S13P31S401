package com.s401.moas.payment.service;

import com.s401.moas.application.domain.ProjectApplication;
import com.s401.moas.application.repository.ProjectApplicationRepository;
import com.s401.moas.contract.domain.Contract;
import com.s401.moas.contract.repository.ContractRepository;
import com.s401.moas.payment.controller.request.TossWebhookPayload;
import com.s401.moas.payment.domain.Order;
import com.s401.moas.payment.domain.OrderStatus;
import com.s401.moas.payment.domain.Payment;
import com.s401.moas.payment.domain.PaymentType;
import com.s401.moas.payment.exception.PaymentException; // PaymentException 임포트
import com.s401.moas.payment.repository.OrderRepository;
import com.s401.moas.payment.repository.PaymentRepository;
import com.s401.moas.payment.service.dto.PaymentApproveResultDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Collections;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class PaymentService {

    private final OrderRepository orderRepository;
    private final ContractRepository contractRepository;
    private final PaymentRepository paymentRepository;
    private final PaymentFailureLogger failureLogger;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${toss.payments.secret-key}")
    private String secretKey;
    @Value("${toss.payments.api-url}")
    private String tossApiUrl;

    public Order createPendingOrder(Contract contract) {
        String orderId = "MOAS_ORD_" + contract.getId() + "_" + UUID.randomUUID().toString().substring(0, 8);
        Order newOrder = Order.builder()
                .id(orderId)
                .contractId(contract.getId())
                .memberId(contract.getLeaderMemberId())
                .amount(contract.getTotalAmount())
                .build();
        return orderRepository.save(newOrder);
    }

    /**
     * 토스페이먼츠 웹훅을 받아 이벤트 타입에 따라 처리 로직을 분기합니다.
     */
    public void processWebhook(TossWebhookPayload payload) {
        if ("PAYMENT_STATUS_CHANGED".equals(payload.getEventType())) {
            TossWebhookPayload.Data data = payload.getData();

            if ("DONE".equals(data.getStatus())) {
                log.info("웹훅: 결제 완료(DONE) 상태 확인. orderId={}", data.getOrderId());

                Long amount = data.getAmount();

                if (amount == null) {
                    log.error("웹훅 처리 실패: 결제 금액을 찾을 수 없습니다. orderId={}", data.getOrderId());
                    return;
                }
                // ---------------------------------

                // approvePayment를 호출하여 공통 로직 실행
                this.approvePayment(data.getPaymentKey(), data.getOrderId(), amount);
            } else {
                log.warn("웹훅: 처리 대상이 아닌 결제 상태 수신. status={}, orderId={}", data.getOrderId(), data.getStatus());
                // TODO: FAILED, CANCELED 등 다른 상태에 대한 처리
            }
        }
    }

    /**
     * 결제를 최종 승인하고, 성공 결과를 DTO로 반환합니다.
     */
    @Transactional
    public PaymentApproveResultDto approvePayment(String paymentKey, String orderId, Long amount) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(PaymentException::orderNotFound);

        if (order.getStatus() == OrderStatus.PAID) {
            log.info("이미 'PAID' 상태인 주문에 대한 중복 승인 요청입니다: orderId={}", orderId);
            return PaymentApproveResultDto.from(order); // 이미 성공했으므로, 현재 상태를 그대로 반환
        }

        // 금액 위변조 검증
        if (!order.getAmount().equals(amount)) {
            failureLogger.recordFailure(order.getId());
            throw PaymentException.amountMismatch();
        }

        // PENDING 상태가 아니면 (이미 FAILED 처리된 경우 등)
        if (order.getStatus() != OrderStatus.PENDING) {
            throw PaymentException.alreadyProcessedOrder();
        }

        HttpHeaders headers = createTossApiHeaders();
        Map<String, Object> requestBody = Map.of("paymentKey", paymentKey, "orderId", orderId, "amount", amount);
        HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<Map<String, Object>> responseEntity = restTemplate.exchange(
                    tossApiUrl, HttpMethod.POST, requestEntity, new ParameterizedTypeReference<>() {});

            if (responseEntity.getStatusCode() == HttpStatus.OK && responseEntity.getBody() != null) {
                Map<String, Object> response = responseEntity.getBody();
                String status = (String) response.get("status");

                if ("DONE".equals(status)) {
                    processPaymentSuccess(order, paymentKey);
                    return PaymentApproveResultDto.from(order); // 성공 결과를 DTO로 반환
                } else {
                    // 실패 시, 실패 기록 후 예외 던지기
                    String failureMessage = (String) response.get("message");
                    failureLogger.recordFailure(order.getId());
                    throw PaymentException.paymentApprovalFailed(failureMessage);
                }
            } else {
                throw PaymentException.tossApiError();
            }

        } catch (Exception e) {
            log.error("토스페이먼츠 API 호출 중 예외 발생: {}", e.getMessage());
            failureLogger.recordFailure(order.getId());
        }
        // 실패 시 예외가 던져지므로, 이 라인에는 도달하지 않음
        return null;
    }

    private void processPaymentSuccess(Order order, String paymentKey) {
        log.info("토스페이먼츠 결제 승인 성공: orderId={}", order.getId());

        // 1. 주문 상태 변경
        order.setPaymentSuccess(paymentKey);

        // 2. 계약서 조회 및 상태 변경
        Contract contract = contractRepository.findById(order.getContractId())
                .orElseThrow(PaymentException::relatedContractNotFound);

        contract.setPaymentCompleted();

        // 3. 원본 지원서 조회 및 상태 변경
        ProjectApplication application = applicationRepository.findByContractId(contract.getId())
                .orElseThrow(() -> PaymentException.relatedApplicationNotFound(contract.getId()));

        application.complete();

        // 4. 결제 장부 기록
        Payment paymentRecord = Payment.builder()
                .orderId(order.getId())
                .memberId(order.getMemberId())
                .amount(order.getAmount())
                .type(PaymentType.PAYMENT)
                .status(PaymentStatus.COMPLETED)
                .completedAt(LocalDateTime.now())
                .build();
        paymentRepository.save(paymentRecord);

        log.info("계약(ID: {}) 상태 PAYMENT_COMPLETED로 변경, 거래 장부 기록 완료.", contract.getId());

        // 5. TODO: NFT 발행을 위한 비동기 작업 시작
    }

    private HttpHeaders createTossApiHeaders() {
        HttpHeaders headers = new HttpHeaders();
        String encodedAuth = Base64.getEncoder().encodeToString((secretKey + ":").getBytes(StandardCharsets.UTF_8));
        headers.setBasicAuth(encodedAuth);
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setAccept(Collections.singletonList(MediaType.APPLICATION_JSON));
        headers.set("Idempotency-Key", UUID.randomUUID().toString());
        return headers;
    }
}