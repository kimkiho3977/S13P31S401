package com.s401.moas.contract.blockchain;

import com.s401.moas.contract.service.dto.CreateContractOnChainCommand;
import com.s401.moas.contract.service.dto.OnChainContractDto;
import com.s401.moas.blockchain.wrapper.MOASContract;
import com.s401.moas.blockchain.wrapper.MOASForwarder;
import com.s401.moas.global.exception.BlockchainTransactionException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.web3j.crypto.Credentials;
import org.web3j.protocol.core.methods.response.TransactionReceipt;
import org.web3j.utils.Numeric;

import java.math.BigInteger;
import java.util.List;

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

    /**
     * 스마트 컨트랙트의 createContract 함수를 호출합니다. (가스비 대납)
     */
    public OnChainContractDto createContractOnChain(CreateContractOnChainCommand command) {
        try {
            log.info("블록체인 계약 생성을 요청합니다. 리더: {}, 아티스트: {}", command.leaderAddress(), command.artistAddress());

            String encodedFunction = moasContract.createContract(
                    command.leaderAddress(),
                    command.artistAddress(),
                    command.tokenUri(),
                    command.sigLeader(),
                    command.sigArtist()
            ).encodeFunctionCall();

            MOASForwarder.ForwardRequestData requestData = createForwardRequestData(encodedFunction, 500_000L);
            TransactionReceipt receipt = moasForwarder.execute(requestData, BigInteger.ZERO).send();

            if (!receipt.isStatusOK()) {
                throw new BlockchainTransactionException("블록체인 트랜잭션이 실패했습니다. (Status: " + receipt.getStatus() + ")");
            }

            List<MOASContract.ContractCreatedEventResponse> events = MOASContract.getContractCreatedEvents(receipt);
            if (events.isEmpty()) {
                throw new BlockchainTransactionException("계약 생성 이벤트를 찾을 수 없습니다.");
            }
            BigInteger tokenId = events.getFirst().tokenId;

            log.info("블록체인 계약 생성 성공! TxHash: {}, TokenId: {}", receipt.getTransactionHash(), tokenId);
            return new OnChainContractDto(receipt.getTransactionHash(), tokenId);
        } catch (Exception e) {
            log.error("블록체인 계약 생성 중 심각한 오류 발생", e);
            throw new BlockchainTransactionException("블록체인 계약 생성 중 오류가 발생했습니다.", e);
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
            throw new BlockchainTransactionException("블록체인 계약 상태 변경 중 오류가 발생했습니다.", e);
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
            throw new BlockchainTransactionException("블록체인 계약 취소 중 오류가 발생했습니다.", e);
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
            throw new BlockchainTransactionException("블록체인 계약 상태 조회 중 오류가 발생했습니다.", e);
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