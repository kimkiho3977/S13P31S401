package com.s401.moas.blockchain.listener;

import com.s401.moas.blockchain.domain.*;
import com.s401.moas.blockchain.repository.ContractNftRepository;
import com.s401.moas.blockchain.repository.OnchainRecordRepository;
import com.s401.moas.blockchain.wrapper.MOASContract;
import com.s401.moas.contract.domain.Contract;
import com.s401.moas.contract.repository.ContractRepository;
import io.reactivex.disposables.Disposable;
import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import lombok.NonNull;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionStatus;
import org.springframework.transaction.support.TransactionCallbackWithoutResult;
import org.springframework.transaction.support.TransactionTemplate;
import org.web3j.protocol.core.DefaultBlockParameterName;

import java.util.List;
import java.util.Optional;

@Slf4j
@Component
public class OnchainEventListener {

    private final MOASContract moasContractListener;
    private final OnchainRecordRepository onchainRecordRepository;
    private final ContractNftRepository contractNftRepository;
    private final ContractRepository contractRepository;
    private final PlatformTransactionManager transactionManager;

    private Disposable contractCreatedSubscription;
    private Disposable statusUpdatedSubscription;
    private Disposable contractCanceledSubscription;

    public OnchainEventListener(
            @Qualifier("moasContractListener") MOASContract moasContractListener,
            OnchainRecordRepository onchainRecordRepository,
            ContractNftRepository contractNftRepository,
            ContractRepository contractRepository,
            PlatformTransactionManager transactionManager
    ) {
        this.moasContractListener = moasContractListener;
        this.onchainRecordRepository = onchainRecordRepository;
        this.contractNftRepository = contractNftRepository;
        this.contractRepository = contractRepository;
        this.transactionManager = transactionManager;
    }

    @PostConstruct
    public void startListening() {
        log.info("===== 블록체인 이벤트 리스너를 시작합니다. =====");

        this.contractCreatedSubscription = moasContractListener.contractCreatedEventFlowable(
                        DefaultBlockParameterName.LATEST, DefaultBlockParameterName.LATEST)
                .subscribe(
                        this::handleContractCreatedEvent,
                        error -> log.error("## ContractCreated 이벤트 구독 중 오류 발생", error)
                );

        this.statusUpdatedSubscription = moasContractListener.contractStatusUpdatedEventFlowable(
                        DefaultBlockParameterName.LATEST, DefaultBlockParameterName.LATEST)
                .subscribe(
                        this::handleStatusUpdatedEvent,
                        error -> log.error("## ContractStatusUpdated 이벤트 구독 중 오류 발생", error)
                );

        this.contractCanceledSubscription = moasContractListener.contractCanceledEventFlowable(
                        DefaultBlockParameterName.LATEST, DefaultBlockParameterName.LATEST)
                .subscribe(
                        this::handleContractCanceledEvent,
                        error -> log.error("## ContractCanceled 이벤트 구독 중 오류 발생", error)
                );
    }

    @PreDestroy
    public void stopListening() {
        log.info("===== 블록체인 이벤트 리스너를 중단합니다. =====");
        if (contractCreatedSubscription != null) contractCreatedSubscription.dispose();
        if (statusUpdatedSubscription != null) statusUpdatedSubscription.dispose();
        if (contractCanceledSubscription != null) contractCanceledSubscription.dispose();
    }

    private void handleContractCreatedEvent(MOASContract.ContractCreatedEventResponse event) {
        log.info("[Onchain Event] ContractCreated 감지! TokenId: {}, TxHash: {}", event.tokenId, event.log.getTransactionHash());

        executeInNewTransaction(status -> {
            Optional<OnchainRecord> recordOpt = onchainRecordRepository
                    .findByContractIdAndActionTypeAndStatus(event.tokenId.longValue(), ActionType.MINT, OnchainStatus.PENDING);

            if (recordOpt.isEmpty()) {
                log.warn("[MINT] 처리할 PENDING 기록을 찾을 수 없습니다. TokenId: {}", event.tokenId);
                return;
            }
            OnchainRecord record = recordOpt.get();
            record.setSucceeded(event.log.getTransactionHash());

            Contract contract = contractRepository.findById(event.tokenId.longValue()).orElse(null);
            if (contract == null) {
                log.error("CRITICAL: Contract가 DB에 없습니다. TokenId: {}", event.tokenId);
                status.setRollbackOnly();
                return;
            }

            ContractNft leaderNft = ContractNft.builder().contractId(contract.getId()).mintTxHash(event.log.getTransactionHash()).ownerMemberId(contract.getLeaderMemberId()).build();
            ContractNft artistNft = ContractNft.builder().contractId(contract.getId()).mintTxHash(event.log.getTransactionHash()).ownerMemberId(contract.getArtistMemberId()).build();
            contractNftRepository.saveAll(List.of(leaderNft, artistNft));
            log.info("DB 처리 완료 [MINT]: OnchainRecord SUCCEEDED, ContractNft 2건 생성. TokenId: {}", event.tokenId);
        });
    }

    private void handleStatusUpdatedEvent(MOASContract.ContractStatusUpdatedEventResponse event) {
        log.info("[Onchain Event] ContractStatusUpdated 감지! TokenId: {}, NewStatus: {}", event.tokenId, event.newStatus);

        executeInNewTransaction(status -> {
            Optional<OnchainRecord> recordOpt = onchainRecordRepository
                    .findByContractIdAndActionTypeAndStatus(event.tokenId.longValue(), ActionType.UPDATE_STATUS, OnchainStatus.PENDING);

            if (recordOpt.isEmpty()) {
                log.warn("[UPDATE_STATUS] 처리할 PENDING 기록을 찾을 수 없습니다. TokenId: {}", event.tokenId);
                return;
            }
            OnchainRecord record = recordOpt.get();
            record.setSucceeded(event.log.getTransactionHash());
            log.info("DB 처리 완료 [UPDATE_STATUS]: OnchainRecord SUCCEEDED. TokenId: {}", event.tokenId);
        });
    }

    private void handleContractCanceledEvent(MOASContract.ContractCanceledEventResponse event) {
        log.info("[Onchain Event] ContractCanceled 감지! TokenId: {}", event.tokenId);

        executeInNewTransaction(status -> {
            Optional<OnchainRecord> recordOpt = onchainRecordRepository
                    .findByContractIdAndActionTypeAndStatus(event.tokenId.longValue(), ActionType.BURN, OnchainStatus.PENDING);

            if (recordOpt.isEmpty()) {
                log.warn("[BURN] 처리할 PENDING 기록을 찾을 수 없습니다. TokenId: {}", event.tokenId);
                return;
            }
            OnchainRecord record = recordOpt.get();
            record.setSucceeded(event.log.getTransactionHash());

            List<ContractNft> nfts = contractNftRepository.findByContractId(event.tokenId.longValue());
            if (nfts.isEmpty()) {
                log.warn("소각할 ContractNft 레코드를 찾을 수 없습니다. TokenId: {}", event.tokenId);
            } else {
                nfts.forEach(ContractNft::burn);
                log.info("DB 처리 완료 [BURN]: OnchainRecord SUCCEEDED, ContractNft {}건 소각 처리. TokenId: {}", nfts.size(), event.tokenId);
            }
        });
    }

    /**
     * 비동기 이벤트 핸들러 내에서 새로운 트랜잭션을 실행하기 위한 헬퍼 메소드
     */
    private void executeInNewTransaction(java.util.function.Consumer<TransactionStatus> action) {
        TransactionTemplate transactionTemplate = new TransactionTemplate(transactionManager);
        transactionTemplate.setPropagationBehavior(TransactionTemplate.PROPAGATION_REQUIRES_NEW);
        transactionTemplate.execute(new TransactionCallbackWithoutResult() {
            @Override
            protected void doInTransactionWithoutResult(@NonNull TransactionStatus status) {
                action.accept(status);
            }
        });
    }
}