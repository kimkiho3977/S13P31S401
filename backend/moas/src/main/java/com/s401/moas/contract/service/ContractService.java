package com.s401.moas.contract.service;

import com.s401.moas.application.domain.ProjectApplication;
import com.s401.moas.application.exception.ApplicationException;
import com.s401.moas.application.repository.ProjectApplicationRepository;
import com.s401.moas.contract.blockchain.config.Eip712Properties;
import com.s401.moas.contract.controller.request.ContractUpdateRequest;
import com.s401.moas.contract.controller.response.TypedDataResponse;
import com.s401.moas.contract.domain.Contract;
import com.s401.moas.contract.domain.ContractStatus;
import com.s401.moas.contract.exception.ContractException;
import com.s401.moas.contract.repository.ContractRepository;
import com.s401.moas.contract.service.dto.ContractDetailDto;
import com.s401.moas.contract.service.dto.ContractFinalizeResponseDto;
import com.s401.moas.contract.service.dto.ContractOfferResponseDto;
import com.s401.moas.contract.service.dto.ContractStatusUpdateDto;
import com.s401.moas.global.util.SignatureVerifier;
import com.s401.moas.member.domain.Member;
import com.s401.moas.member.exception.MemberException;
import com.s401.moas.member.repository.MemberRepository;
import com.s401.moas.payment.domain.Order;
import com.s401.moas.payment.domain.OrderStatus;
import com.s401.moas.payment.exception.PaymentException;
import com.s401.moas.payment.repository.OrderRepository;
import com.s401.moas.payment.service.PaymentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ContractService {

    private final ContractRepository contractRepository;
    private final Eip712Properties eip712Properties;
    private final ProjectApplicationRepository applicationRepository;
    private final SignatureVerifier signatureVerifier;
    private final PaymentService paymentService;
    // TODO: Project, ProjectPosition 도메인의 Repository 주입이 필요합니다.
    // private final ProjectRepository projectRepository;
    private final MemberRepository memberRepository;
    private final OrderRepository orderRepository;
    private final ActionLogService actionLogService;
    // private final ContractNftRepository contractNftRepository;

    @Transactional
    public ContractOfferResponseDto offerContract(Long applicationId, Integer leaderMemberId, String title,
                                                  String description, LocalDateTime startAt, LocalDateTime endAt,
                                                  Long totalAmount) {
        // 1. 지원서 조회 (404 Not Found: 없거나 지원자가 취소한 경우)
        ProjectApplication application = applicationRepository.findByIdAndDeletedAtIsNull(applicationId)
                .orElseThrow(ApplicationException::applicationNotFound);

        // 2. 권한 검증: 요청자가 해당 프로젝트의 리더인지 확인 (403 Forbidden)
        // TODO: 아래 로직은 Project, ProjectPosition 엔티티 및 리포지토리가 구현되어야 완성 가능합니다.
        // Project project = findProjectByApplication(application);
        // if (!project.getLeaderId().equals(leaderMemberId)) {
        //     throw ApplicationException.notProjectLeader();
        // }

        // 3. 계약서 엔티티 생성
        // TODO: 수수료율은 DB나 설정 파일에서 가져오는 로직으로 변경 필요
        BigDecimal feeRate = new BigDecimal("3.5");

        // TODO: projectId는 application -> projectPosition -> project 를 통해 조회해야 함.
        Integer tempProjectId = 1; // 임시 projectId

        Contract newContract = Contract.builder()
                .projectId(tempProjectId)
                .leaderMemberId(leaderMemberId)
                .artistMemberId(application.getMemberId()) // 지원서에서 아티스트 ID 가져오기
                .title(title)
                .description(description)
                .startAt(startAt)
                .endAt(endAt)
                .totalAmount(totalAmount)
                .appliedFeeRate(feeRate)
                .build();

        // 4. 계약서 저장
        Contract savedContract = contractRepository.save(newContract);

        // 5. 지원서 상태를 OFFERED로 변경 (내부적으로 409 Conflict 검증)
        application.offer(savedContract.getId());

        // 6. 결과 DTO 생성 및 반환
        return ContractOfferResponseDto.of(savedContract, application.getId(), application.getStatus());
    }

    public ContractDetailDto getContractDetails(Long contractId, Integer memberId) {
        // 1. 계약서 조회 (404 Not Found)
        Contract contract = contractRepository.findById(contractId)
                .orElseThrow(ContractException::contractNotFound);

        // 2. 권한 검증 (403 Forbidden)
        if (!contract.getLeaderMemberId().equals(memberId) && !contract.getArtistMemberId().equals(memberId)) {
            throw ContractException.contractAccessDenied();
        }

        Member leader = memberRepository.findById(contract.getLeaderMemberId())
                .orElseThrow(MemberException::memberNotFound);
        Member artist = memberRepository.findById(contract.getArtistMemberId())
                .orElseThrow(MemberException::memberNotFound);

        // 3. 관련 데이터 조회 및 DTO 빌드 (미구현 부분은 더미 데이터 사용)
        ContractDetailDto.ContractDetailDtoBuilder builder = ContractDetailDto.builder()
                .contractId(contract.getId())
                .title(contract.getTitle())
                .description(contract.getDescription())
                .startAt(contract.getStartAt())
                .endAt(contract.getEndAt())
                .totalAmount(contract.getTotalAmount())
                .status(contract.getStatus())
                .createdAt(contract.getCreatedAt())
                // TODO: Project 정보 조회 로직 (현재는 더미)
                .projectId(contract.getProjectId())
                .projectTitle("알파 프로젝트 모집 (더미)")
                .leaderId(contract.getLeaderMemberId())
                .leaderNickname(leader.getNickname())
                .artistId(contract.getArtistMemberId())
                .artistNickname(artist.getNickname());

        // 4. 조건부 NFT 정보 추가
        List<ContractStatus> nftVisibleStatus = Arrays.asList(
                ContractStatus.PAYMENT_COMPLETED, ContractStatus.COMPLETED, ContractStatus.CANCELLATION_REQUESTED
        );

        if (nftVisibleStatus.contains(contract.getStatus())) {
            // TODO: 실제 contract_nft 테이블 조회 로직 (현재는 더미)
            builder.nftTokenId("101")
                    .nftMintTxHash("0x123abc...")
                    .nftExplorerUrl("https://sepolia.etherscan.io/nft/0xabc.../101");
        }

        return builder.build();
    }

    /**
     * 아티스트가 제시된 계약을 거절합니다.
     *
     * @param contractId     거절할 계약서 ID
     * @param artistMemberId 요청한 회원 ID (계약 대상 아티스트)
     * @return 상태가 변경된 계약 정보 DTO
     */
    @Transactional
    public ContractStatusUpdateDto declineContract(Long contractId, Integer artistMemberId) {
        // 1. 계약서 조회 (404 Not Found)
        Contract contract = contractRepository.findById(contractId)
                .orElseThrow(ContractException::contractNotFound);

        // 2. 권한 검증: 요청자가 해당 계약의 아티스트인지 확인 (403 Forbidden)
        if (!contract.getArtistMemberId().equals(artistMemberId)) {
            throw ContractException.contractAccessDenied();
        }

        // 3. 엔티티의 비즈니스 메서드 호출 (상태 변경 및 409 Conflict 검증)
        contract.decline();

        return ContractStatusUpdateDto.from(contract);
    }

    /**
     * 리더가 거절된 계약을 수정하여 재제시합니다.
     *
     * @param contractId     수정할 계약서 ID
     * @param leaderMemberId 요청한 회원 ID (프로젝트 리더)
     * @param request        변경할 계약 내용을 담은 DTO
     * @return 상태가 변경된 계약 정보 DTO
     */
    @Transactional
    public ContractStatusUpdateDto reofferContract(Long contractId, Integer leaderMemberId, ContractUpdateRequest request) {
        // 1. 계약서 조회 (404 Not Found)
        Contract contract = contractRepository.findById(contractId)
                .orElseThrow(ContractException::contractNotFound);

        // 2. 권한 검증: 요청자가 해당 계약의 리더인지 확인 (403 Forbidden)
        if (!contract.getLeaderMemberId().equals(leaderMemberId)) {
            throw ContractException.contractAccessDenied(); // 기존 예외 재사용
        }

        // 3. 엔티티의 비즈니스 메서드 호출 (부분 업데이트, 상태 변경, 409 Conflict 검증)
        contract.updateAndReoffer(request);

        return ContractStatusUpdateDto.from(contract);
    }

    /**
     * 리더가 계약 제안을 철회합니다.
     *
     * @param contractId     철회할 계약서 ID
     * @param leaderMemberId 요청한 회원 ID (프로젝트 리더)
     * @return 상태가 변경된 계약 정보 DTO
     */
    @Transactional
    public ContractStatusUpdateDto withdrawContract(Long contractId, Integer leaderMemberId) {
        // 1. 계약서 조회 (404 Not Found)
        Contract contract = contractRepository.findById(contractId)
                .orElseThrow(ContractException::contractNotFound);

        // 2. 권한 검증: 요청자가 해당 계약의 리더인지 확인 (403 Forbidden)
        if (!contract.getLeaderMemberId().equals(leaderMemberId)) {
            throw ContractException.contractAccessDenied();
        }

        // 3. 엔티티의 비즈니스 메서드 호출 (상태 변경 및 409 Conflict 검증)
        contract.withdraw();

        return ContractStatusUpdateDto.from(contract);
    }

    /**
     * EIP-712 서명을 위한 구조화된 데이터를 생성합니다.
     *
     * @param contractId 대상 계약 ID
     * @param memberId   요청자 ID (권한 검증용)
     * @return EIP-712 TypedData 형식의 DTO
     */
    public TypedDataResponse getSignatureData(Long contractId, Integer memberId) {
        // 1. 계약서 및 권한 검증
        Contract contract = contractRepository.findById(contractId)
                .orElseThrow(ContractException::contractNotFound);
        if (!contract.getLeaderMemberId().equals(memberId) && !contract.getArtistMemberId().equals(memberId)) {
            throw ContractException.contractAccessDenied();
        }

        Member leader = memberRepository.findById(contract.getLeaderMemberId())
                .orElseThrow(MemberException::memberNotFound);
        Member artist = memberRepository.findById(contract.getArtistMemberId())
                .orElseThrow(MemberException::memberNotFound);

        String leaderAddress = leader.getWalletAddress();
        String artistAddress = artist.getWalletAddress();

        // 3. EIP-712 데이터 구조 생성

        // Domain
        TypedDataResponse.Domain domain = TypedDataResponse.Domain.builder()
                .name(eip712Properties.getDomain().getName())
                .version(eip712Properties.getDomain().getVersion())
                .chainId(eip712Properties.getChainId())
                .verifyingContract(eip712Properties.getVerifyingContract())
                .build();

        // Types (Solidity 코드와 정확히 일치하도록 수정)
        List<TypedDataResponse.Type> eip712DomainType = List.of(
                TypedDataResponse.Type.builder().name("name").type("string").build(),
                TypedDataResponse.Type.builder().name("version").type("string").build(),
                TypedDataResponse.Type.builder().name("chainId").type("uint256").build(),
                TypedDataResponse.Type.builder().name("verifyingContract").type("address").build()
        );

        // Solidity의 "ContractSignature(...)" 정의와 필드명, 순서, 타입을 완벽하게 일치시킴
        List<TypedDataResponse.Type> contractSignatureType = List.of(
                TypedDataResponse.Type.builder().name("tokenId").type("uint256").build(),
                TypedDataResponse.Type.builder().name("title").type("string").build(),
                TypedDataResponse.Type.builder().name("leader").type("address").build(),
                TypedDataResponse.Type.builder().name("artist").type("address").build(),
                TypedDataResponse.Type.builder().name("totalAmount").type("uint256").build(),
                TypedDataResponse.Type.builder().name("startsAt").type("string").build(),
                TypedDataResponse.Type.builder().name("endsAt").type("string").build()
        );

        Map<String, List<TypedDataResponse.Type>> types = Map.of(
                "EIP712Domain", eip712DomainType,
                "ContractSignature", contractSignatureType // 구조체 이름 일치
        );

        // Message (Solidity의 structHash 생성 로직과 일치하도록 수정)
        TypedDataResponse.Message message = TypedDataResponse.Message.builder()
                .tokenId(String.valueOf(contract.getId())) // DB의 contract.id를 tokenId로 사용
                .title(contract.getTitle())
                .leader(leaderAddress)
                .artist(artistAddress)
                .totalAmount(String.valueOf(contract.getTotalAmount()))
                .startsAt(contract.getStartAt().toString())
                .endsAt(contract.getEndAt().toString())
                .build();

        // 최종 TypedData 객체 반환
        return TypedDataResponse.builder()
                .domain(domain)
                .types(types)
                .primaryType("ContractSignature")
                .message(message)
                .build();
    }

    /**
     * 아티스트가 제시된 계약을 수락하고 서명을 제출합니다.
     *
     * @param contractId     수락할 계약서 ID
     * @param artistMemberId 요청한 회원 ID (계약 대상 아티스트)
     * @param artistSignature 아티스트의 EIP-712 서명값
     * @return 상태가 변경된 계약 정보 DTO
     */
    @Transactional
    public ContractStatusUpdateDto acceptContract(Long contractId, Integer artistMemberId, String artistSignature) {
        // 1. 계약서 조회
        Contract contract = contractRepository.findById(contractId)
                .orElseThrow(ContractException::contractNotFound);

        // 2. 권한 검증: 요청자가 해당 계약의 아티스트인지 확인
        if (!contract.getArtistMemberId().equals(artistMemberId)) {
            throw ContractException.contractAccessDenied();
        }

        // 3. 서명 유효성 검증
        // a. 서명에 사용되었을 원본 TypedData를 다시 생성합니다.
        // getSignatureData는 권한 검증을 포함하므로 memberId를 그대로 전달합니다.
        TypedDataResponse originalTypedData = this.getSignatureData(contractId, artistMemberId);

        // b. MemberRepository를 통해 artistMemberId의 지갑 주소를 조회합니다.
        Member artist = memberRepository.findById(contract.getArtistMemberId())
                .orElseThrow(MemberException::memberNotFound);
        String artistWalletAddress = artist.getWalletAddress();

        // c. SignatureVerifier를 사용하여 서명을 검증합니다.
        boolean isSignatureValid = signatureVerifier.verify(artistWalletAddress, originalTypedData, artistSignature);
        // d. 검증 실패 시 예외를 발생시킵니다.
        if (!isSignatureValid) {
            throw ContractException.signatureInvalid();
        }

        // 4. 엔티티의 비즈니스 메서드 호출 (상태 변경 및 409 Conflict 검증)
        contract.accept(artistSignature);

        // 5. TODO: 프로젝트 리더에게 알림을 보내는 로직 추가 (예: NotificationService 호출)

        return ContractStatusUpdateDto.from(contract);
    }

    /**
     * 리더가 계약을 최종 체결하고 결제를 준비합니다.
     *
     * @param contractId     체결할 계약서 ID
     * @param leaderMemberId 요청한 회원 ID (프로젝트 리더)
     * @param leaderSignature 리더의 EIP-712 서명값
     * @return 상태 변경 및 결제 정보가 포함된 DTO
     */
    @Transactional
    public ContractFinalizeResponseDto finalizeContract(Long contractId, Integer leaderMemberId, String leaderSignature) {
        // 1. 계약서 조회 및 리더 권한 검증
        Contract contract = contractRepository.findById(contractId)
                .orElseThrow(ContractException::contractNotFound);
        if (!contract.getLeaderMemberId().equals(leaderMemberId)) {
            throw ContractException.contractAccessDenied();
        }

        // 2. 리더 서명 유효성 검증
        TypedDataResponse originalTypedData = this.getSignatureData(contractId, leaderMemberId);
        Member leader = memberRepository.findById(leaderMemberId)
                .orElseThrow(MemberException::memberNotFound);

        String leaderWalletAddress = leader.getWalletAddress();
        boolean isSignatureValid = signatureVerifier.verify(leaderWalletAddress, originalTypedData, leaderSignature);
        if (!isSignatureValid) {
            throw ContractException.signatureInvalid();
        }

        // 3. 엔티티의 비즈니스 메서드 호출 (상태 변경 및 409 Conflict 검증)
        contract.finalizeContract(leaderSignature);

        // --- 4. 실제 PaymentService를 호출하여 결제 주문 생성 ---
        Order newOrder = paymentService.createPendingOrder(contract);
        // -----------------------------------------------------------

        // 5. 프론트엔드에 전달할 결제 정보 DTO 생성
        ContractFinalizeResponseDto.PaymentInfo paymentInfo = ContractFinalizeResponseDto.PaymentInfo.builder()
                .orderId(newOrder.getId())
                .amount(newOrder.getAmount())
                .productName(contract.getTitle())
                // TODO: 실제 결제 진행할 때는 사용자 실명 필요
                .customerName(leader.getNickname())
                .build();

        return ContractFinalizeResponseDto.builder()
                .contractId(contract.getId())
                .status(contract.getStatus())
                .paymentInfo(paymentInfo)
                .build();
    }

    /**
     * 리더의 구매 확정 요청을 처리합니다. (정산)
     * @param contractId     구매 확정할 계약 ID
     * @param leaderMemberId 요청한 리더의 ID
     * @return 상태가 변경된 계약 정보 DTO
     */
    @Transactional
    public ContractStatusUpdateDto confirmPaymentAndTriggerSettlement(Long contractId, Integer leaderMemberId) {
        // --- 1. 검증 절차 ---
        log.info("계약 구매 확정 프로세스 시작: contractId={}, leaderId={}", contractId, leaderMemberId);
        Contract contract = contractRepository.findById(contractId)
                .orElseThrow(ContractException::contractNotFound);

        // a. 요청자가 리더인지 확인
        if (!contract.getLeaderMemberId().equals(leaderMemberId)) {
            throw ContractException.contractAccessDenied();
        }
        // b. 계약이 '결제 완료' 상태인지 확인 (우리 시스템 내부 상태 기준)
        if (contract.getStatus() != ContractStatus.PAYMENT_COMPLETED) {
            throw ContractException.cannotConfirmInvalidStatus();
        }

        // --- 2. DB 작업 및 PG사 요청 ---
        // a. 관련 주문(Order) 정보 조회
        Order order = orderRepository.findFirstByContractIdAndStatusOrderByCreatedAtDesc(contractId, OrderStatus.PAID)
                .orElseThrow(PaymentException::orderNotFound);

        // b. PaymentService를 통해 PG사 구매 확정 요청 및 내부 정산 처리
        //    (이 메서드 내부에서 실패 시 예외가 발생하여 롤백됨)
        paymentService.processPurchaseConfirmation(order.getId());

        // c. 모든 오프체인 작업 성공 후, 계약 상태를 'COMPLETED'로 변경
        contract.complete(); // Contract 엔티티의 상태 변경 메서드 호출

        // --- 3. 온체인 데이터 변경 (TODO) ---
        // TODO: [온체인] 스마트 컨트랙트의 계약 상태를 'Completed'로 변경하는 비동기 로직 호출 필요
        // - 가스비 추정 및 트랜잭션 전송 모듈을 사용하여 처리
        // - (예시) onChainService.updateContractStatusAsync(contract.getId(), "Completed");

        log.info("계약 구매 확정 프로세스 성공: contractId={}, newStatus={}", contract.getId(), contract.getStatus());
        return ContractStatusUpdateDto.from(contract);
    }

    /**
     * [사용자] 계약 취소를 요청합니다.
     */
    @Transactional
    public ContractStatusUpdateDto requestContractCancellation(Long contractId, Integer memberId, String reason) {
        log.info("계약 취소 요청 처리 시작: contractId={}, memberId={}", contractId, memberId);

        Contract contract = contractRepository.findById(contractId)
                .orElseThrow(ContractException::contractNotFound);

        if (!contract.getLeaderMemberId().equals(memberId) && !contract.getArtistMemberId().equals(memberId)) {
            throw ContractException.contractAccessDenied();
        }

        contract.requestCancellation();

        actionLogService.recordAction(
                contract.getId(), "CONTRACT_CANCELLATION_REQUESTED", memberId, Map.of("reason", reason));

        log.info("계약 취소 요청 처리 성공: contractId={}, newStatus={}", contract.getId(), contract.getStatus());
        return ContractStatusUpdateDto.from(contract);
    }

    /**
     * [관리자] 요청된 계약 취소를 승인하고 환불을 진행합니다.
     * 프로젝트 시작일 전/후에 따라 전액/부분 환불 로직을 분기합니다.
     */
    @Transactional
    public ContractStatusUpdateDto approveContractCancellation(Long contractId, Integer adminMemberId, String adminMemo, Long settlementAmountToArtist) {
        log.info("관리자 계약 취소 승인 처리 시작: contractId={}", contractId);

        Contract contract = contractRepository.findById(contractId)
                .orElseThrow(ContractException::contractNotFound);

        Order order = orderRepository.findFirstByContractIdAndStatusOrderByCreatedAtDesc(contractId, OrderStatus.PAID)
                .orElseThrow(PaymentException::relatedOrderNotFound);

        // --- 👇 핵심 분기 로직 ---
        boolean isBeforeProjectStart = LocalDateTime.now().isBefore(contract.getStartAt());

        if (isBeforeProjectStart) {
            // 시나리오 A: 프로젝트 시작 전 -> 전액 환불
            log.info("프로젝트 시작 전 취소 요청. 전액 환불을 진행합니다. contractId={}", contractId);
            paymentService.refundFullAmount(order.getId(), adminMemo);
        } else {
            // 시나리오 B: 프로젝트 진행 중 -> 관리자가 결정한 금액으로 부분 환불 및 내부 정산
            log.info("프로젝트 진행 중 취소 요청. 부분 환불 및 내부 정산을 진행합니다. contractId={}", contractId);

            if (settlementAmountToArtist == null || settlementAmountToArtist < 0) {
                // 관리자가 아티스트 지급액을 입력하지 않은 경우 (Validation)
                throw new IllegalArgumentException("프로젝트 진행 중 취소 시에는 아티스트 정산 금액을 반드시 지정해야 합니다.");
            }

            long totalAmount = order.getAmount();
            long refundAmountToLeader = totalAmount - settlementAmountToArtist;

            if (refundAmountToLeader < 0) {
                throw new IllegalArgumentException("환불 금액이 0보다 작을 수 없습니다.");
            }

            // 1. 리더에게 부분 환불 요청
            if (refundAmountToLeader > 0) {
                paymentService.refundPartialAmount(order.getId(), adminMemo, refundAmountToLeader);
            }

            // 2. 아티스트에게 지급할 금액을 '정산 예정(PENDING)'으로 기록
            if (settlementAmountToArtist > 0) {
                paymentService.createSettlementRecordForArtist(order, settlementAmountToArtist); // ✅ 새로운 메서드 필요
            }
        }

        contract.approveCancellation(); // 계약 상태 CANCELED로 변경

        actionLogService.recordAction(
                contract.getId(), "CONTRACT_CANCELLATION_APPROVED", adminMemberId,
                Map.of("adminMemo", adminMemo, "settlementAmountToArtist", settlementAmountToArtist));

        // TODO: [온체인] NFT 소각 로직

        log.info("관리자 계약 취소 승인 처리 성공: contractId={}, newStatus={}", contract.getId(), contract.getStatus());
        return ContractStatusUpdateDto.from(contract);
    }
}