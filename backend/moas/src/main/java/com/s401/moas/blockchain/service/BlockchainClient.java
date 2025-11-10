package com.s401.moas.blockchain.service;

import com.s401.moas.blockchain.service.dto.CreateContractOnChainCommand;
import com.s401.moas.blockchain.service.dto.OnChainContractDto;
import com.s401.moas.blockchain.wrapper.MOASContract;
import com.s401.moas.blockchain.wrapper.MOASForwarder;
import com.s401.moas.blockchain.exception.BlockchainException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.web3j.crypto.Credentials;
import org.web3j.protocol.core.methods.response.TransactionReceipt;
import org.web3j.utils.Numeric;

import java.math.BigInteger;
import java.util.List;
import java.util.concurrent.CompletableFuture;

@Slf4j
@Component
public class BlockchainClient {

    private final MOASForwarder moasForwarder;
    private final MOASContract moasContract;
    private final Credentials credentials;

    @Value("${blockchain.contract.moas-address}")
    private String moasContractAddress;

    public BlockchainClient(
            @Qualifier("moasForwarder") MOASForwarder moasForwarder,
            @Qualifier("moasContract") MOASContract moasContract,
            Credentials credentials
    ) {
        this.moasForwarder = moasForwarder;
        this.moasContract = moasContract;
        this.credentials = credentials;
    }

    // =========================================================================
    // =========== [신규] 비동기 트랜잭션 전송 (Send-and-Forget) 메소드들 ===========
    // =========================================================================

    /**
     * [비동기] 계약 생성 트랜잭션을 전송하고 즉시 트랜잭션 해시를 반환합니다.
     */
    public String sendCreateContractTransaction(CreateContractOnChainCommand command) throws Exception {
        log.info("[비동기 전송] 계약 생성 트랜잭션을 전송합니다. TokenId: {}", command.tokenId());
        String encodedFunction = moasContract.createContract(
                command.tokenId(), command.title(), command.leaderAddress(), command.artistAddress(),
                command.totalAmount(), command.startsAt(), command.endsAt(), command.tokenUri(),
                command.sigLeader(), command.sigArtist()
        ).encodeFunctionCall();

        MOASForwarder.ForwardRequestData requestData = createForwardRequestData(encodedFunction, 700_000L);

        // .send() 대신 .sendAsync()를 사용하여 CompletableFuture를 얻고, 즉시 txHash를 추출합니다.
        CompletableFuture<TransactionReceipt> future = moasForwarder.execute(requestData, BigInteger.ZERO).sendAsync();
        return future.get().getTransactionHash(); // get()으로 txHash가 생성될 때까지만 잠시 기다립니다.
    }

    /**
     * [비동기] 계약 상태 변경 트랜잭션을 전송하고 즉시 트랜잭션 해시를 반환합니다.
     */
    public String sendUpdateContractStatusTransaction(BigInteger tokenId) throws Exception {
        log.info("[비동기 전송] 계약 상태 변경 트랜잭션을 전송합니다. TokenId: {}", tokenId);
        String encodedFunction = moasContract.updateContractStatus(tokenId, BigInteger.ONE).encodeFunctionCall();
        MOASForwarder.ForwardRequestData requestData = createForwardRequestData(encodedFunction, 200_000L);

        CompletableFuture<TransactionReceipt> future = moasForwarder.execute(requestData, BigInteger.ZERO).sendAsync();
        return future.get().getTransactionHash();
    }

    /**
     * [비동기] 계약 취소 트랜잭션을 전송하고 즉시 트랜잭션 해시를 반환합니다.
     */
    public String sendCancelContractTransaction(BigInteger tokenId) throws Exception {
        log.info("[비동기 전송] 계약 취소 트랜잭션을 전송합니다. TokenId: {}", tokenId);
        String encodedFunction = moasContract.cancelContract(tokenId).encodeFunctionCall();
        MOASForwarder.ForwardRequestData requestData = createForwardRequestData(encodedFunction, 300_000L);

        CompletableFuture<TransactionReceipt> future = moasForwarder.execute(requestData, BigInteger.ZERO).sendAsync();
        return future.get().getTransactionHash();
    }

    // =========================================================================
    // ================ [기존] 동기 트랜잭션 처리 (Wait-for-Receipt) 메소드들 ================
    // =========================================================================


    /**
     * 스마트 컨트랙트의 createContract 함수를 호출합니다. (가스비 대납)
     */
    public OnChainContractDto createContractOnChain(CreateContractOnChainCommand command) {
        try {
            log.info("블록체인 계약 생성을 요청합니다. TokenId: {}, 리더: {}", command.tokenId(), command.leaderAddress());

            // 1. [데이터 인코딩] 새로운 파라미터로 createContract 함수 호출 데이터를 인코딩합니다.
            String encodedFunction = moasContract.createContract(
                    command.tokenId(),
                    command.title(),
                    command.leaderAddress(),
                    command.artistAddress(),
                    command.totalAmount(),
                    command.startsAt(),
                    command.endsAt(),
                    command.tokenUri(),
                    command.sigLeader(),
                    command.sigArtist()
            ).encodeFunctionCall();

            // 2. [ForwardRequestData 생성] 이 부분은 이전과 동일하게 유지됩니다.
            MOASForwarder.ForwardRequestData requestData = createForwardRequestData(encodedFunction, 700_000L); // 가스비는 조금 더 넉넉하게

            // 3. [트랜잭션 전송] execute 함수를 호출합니다.
            TransactionReceipt receipt = moasForwarder.execute(requestData, BigInteger.ZERO).send();

            if (!receipt.isStatusOK()) {
                throw BlockchainException.transactionFailed();
            }

            // 4. [이벤트 검증] 트랜잭션이 성공했는지, 그리고 우리가 보낸 tokenId로 이벤트가 발생했는지 확인합니다.
            List<MOASContract.ContractCreatedEventResponse> events = MOASContract.getContractCreatedEvents(receipt);
            if (events.isEmpty() || !events.get(0).tokenId.equals(command.tokenId())) {
                throw BlockchainException.eventNotFound();
            }

            log.info("블록체인 계약 생성 성공 TxHash: {}, TokenId: {}", receipt.getTransactionHash(), command.tokenId());

            // 5. [Dto 반환] tokenId를 파싱할 필요 없이, 우리가 전달한 tokenId를 그대로 반환합니다.
            return new OnChainContractDto(receipt.getTransactionHash(), command.tokenId());

        } catch (Exception e) {
            log.error("블록체인 계약 생성 중 심각한 오류 발생", e);
            throw BlockchainException.transactionFailed(e);
        }
    }

    /**
     * 계약 상태를 'Completed'로 변경합니다. (가스비 대납)
     */
    public TransactionReceipt updateContractStatusOnChain(BigInteger tokenId) {
        try {
            log.info("블록체인 계약 상태 변경을 요청합니다. TokenId: {}", tokenId);
            BigInteger completedStatus = BigInteger.ONE; // Solidity Enum: Completed = 1

            String encodedFunction = moasContract.updateContractStatus(tokenId, completedStatus).encodeFunctionCall();
            MOASForwarder.ForwardRequestData requestData = createForwardRequestData(encodedFunction, 200_000L);

            TransactionReceipt receipt = moasForwarder.execute(requestData, BigInteger.ZERO).send();
            log.info("블록체인 계약 상태 변경 성공! TxHash: {}", receipt.getTransactionHash());
            return receipt;
        } catch (Exception e) {
            log.error("블록체인 계약 상태 변경 중 오류 발생", e);
            throw BlockchainException.transactionFailed(e);
        }
    }

    /**
     * 계약을 취소하고 토큰을 소각합니다. (가스비 대납)
     */
    public TransactionReceipt cancelContractOnChain(BigInteger tokenId) {
        try {
            log.info("블록체인 계약 취소를 요청합니다. TokenId: {}", tokenId);

            String encodedFunction = moasContract.cancelContract(tokenId).encodeFunctionCall();
            MOASForwarder.ForwardRequestData requestData = createForwardRequestData(encodedFunction, 300_000L);

            TransactionReceipt receipt = moasForwarder.execute(requestData, BigInteger.ZERO).send();
            log.info("블록체인 계약 취소 성공! TxHash: {}", receipt.getTransactionHash());
            return receipt;
        } catch (Exception e) {
            log.error("블록체인 계약 취소 중 오류 발생", e);
            throw BlockchainException.transactionFailed(e);
        }
    }

    /**
     * 특정 계약(토큰)의 현재 상태를 블록체인에서 조회합니다. (읽기 전용)
     */
    public BigInteger getContractStatus(BigInteger tokenId) {
        try {
            return moasContract.contractStatus(tokenId).send();
        } catch (Exception e) {
            log.error("블록체인 계약 상태 조회 중 오류 발생. TokenId: {}", tokenId, e);
            throw BlockchainException.transactionFailed(e);
        }
    }

    /**
     * 중복되는 ForwardRequestData 생성 로직을 캡슐화한 헬퍼 메소드
     */
    private MOASForwarder.ForwardRequestData createForwardRequestData(String encodedFunctionData, long gasLimit) {
        // deadline: 현재 Unix timestamp (초 단위) + 5분(300초)
        BigInteger deadline = BigInteger.valueOf(System.currentTimeMillis() / 1000 + 300);

        return new MOASForwarder.ForwardRequestData(
                credentials.getAddress(),                   // from (String): 요청을 보내는 주체 (서버 지갑)
                moasContractAddress,                        // to (String): 최종 목적지 컨트랙트
                BigInteger.ZERO,                            // value (BigInteger): 함께 보낼 이더 (없음)
                BigInteger.valueOf(gasLimit),               // gas (BigInteger): 트랜잭션 최대 가스 한도
                deadline,                                   // deadline (BigInteger): 트랜잭션 만료 시간
                Numeric.hexStringToByteArray(encodedFunctionData), // data (byte[]): 실행할 함수 데이터
                new byte[0]                                 // signature (byte[]): 서버가 직접 호출하므로 빈 서명
        );
    }
}