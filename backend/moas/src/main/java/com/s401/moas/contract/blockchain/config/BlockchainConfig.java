package com.s401.moas.contract.blockchain.config;

import com.s401.moas.blockchain.wrapper.MOASContract;
import com.s401.moas.blockchain.wrapper.MOASForwarder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.web3j.crypto.Credentials;
import org.web3j.protocol.Web3j;
import org.web3j.protocol.http.HttpService;
import org.web3j.tx.gas.DefaultGasProvider;

/**
 * 블록체인 연동에 필요한 Web3j 관련 Bean들을 설정하고 Spring Application Context에 등록합니다.
 * 이 클래스를 통해 서버의 다른 부분에서는 설정 값 없이 편리하게 블록체인과 상호작용할 수 있습니다.
 */
@Configuration
public class BlockchainConfig {

    // application.yml을 통해 .env 파일에서 주입된 값들입니다.
    @Value("${blockchain.network.rpc-url}")
    private String rpcUrl;

    @Value("${blockchain.wallet.private-key}")
    private String privateKey;

    @Value("${blockchain.contract.moas-address}")
    private String moasContractAddress;

    @Value("${blockchain.contract.forwarder-address}")
    private String forwarderContractAddress;

    /**
     * 이더리움 노드와 JSON-RPC 통신을 담당하는 Web3j 인스턴스를 Bean으로 등록합니다.
     * 모든 블록체인 통신의 기본 관문입니다.
     */
    @Bean
    public Web3j web3j() {
        return Web3j.build(new HttpService(rpcUrl));
    }

    /**
     * 트랜잭션 서명에 사용될 서버 지갑의 자격 증명(Credentials)을 Bean으로 등록합니다.
     * privateKey를 사용하여 생성됩니다.
     */
    @Bean
    public Credentials credentials() {
        return Credentials.create(privateKey);
    }

    /**
     * [쓰기용/트랜잭션용] MOASForwarder Wrapper를 Bean으로 등록합니다.
     * 서버는 이 인스턴스를 통해 트랜잭션을 전송하여 가스비를 대납합니다. (Meta-transaction)
     * 실제 트랜잭션을 실행하므로 서버 지갑(Credentials)이 필요합니다.
     *
     * @param web3j 위에서 등록한 Web3j Bean
     * @param credentials 위에서 등록한 Credentials Bean
     * @return 쓰기 작업용 MOASForwarder 인스턴스
     */
    @Bean("moasForwarder")
    public MOASForwarder moasForwarder(Web3j web3j, Credentials credentials) {
        // 일반적인 트랜잭션에 대한 가스 가격과 한도를 자동으로 설정해줍니다.
        DefaultGasProvider gasProvider = new DefaultGasProvider();
        return MOASForwarder.load(forwarderContractAddress, web3j, credentials, gasProvider);
    }

    /**
     * [읽기용/조회용] MOASContract Wrapper를 Bean으로 등록합니다.
     * 컨트랙트의 상태(e.g., contractStatus) 조회 등 가스비가 들지 않는
     * view, pure 함수(read-only)를 호출할 때 사용됩니다.
     *
     * @param web3j 위에서 등록한 Web3j Bean
     * @return 읽기 작업용 MOASContract 인스턴스
     */
    @Bean("moasContract")
    public MOASContract moasContract(Web3j web3j) {
        // 읽기 전용 함수 호출에는 서명이 필요 없으므로, 유효한 형식의 더미 Credentials 객체를 전달합니다.
        // Web3j Wrapper의 load 메소드 시그니처를 맞추기 위한 목적입니다.
        Credentials dummyCredentials = Credentials.create("0x0000000000000000000000000000000000000000000000000000000000000001");
        return MOASContract.load(moasContractAddress, web3j, dummyCredentials, new DefaultGasProvider());
    }
}