package com.ssafy.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.web3j.crypto.Credentials;
import org.web3j.protocol.Web3j;
import org.web3j.protocol.http.HttpService;
import org.web3j.tx.TransactionManager;
import org.web3j.tx.RawTransactionManager;
import org.web3j.tx.response.PollingTransactionReceiptProcessor;

@Configuration
public class Web3Config {

    @Value("${web3.rpc}")
    private String rpc;

    @Value("${web3.pk}")
    private String pk;

    @Value("${web3.chainId}")
    private long chainId;

    // moment-address도 필요하면 추가
    @Value("${web3.momentAddress:}")
    private String momentAddress;

    @Bean
    public Web3j web3j() {
        return Web3j.build(new HttpService(rpc));
    }

    @Bean
    public Credentials credentials() {
        if (pk == null || pk.isBlank()) {
            throw new IllegalStateException("web3.pk 값이 비어있습니다 (환경변수 WEB3_PK 확인).");
        }
        return Credentials.create(pk);
    }

    @Bean
    public TransactionManager txManager(Web3j web3j, Credentials credentials) {
        // PollingTransactionReceiptProcessor: 15초마다 최대 30회 확인 = 약 7.5분
        return new RawTransactionManager(
            web3j,
            credentials,
            (int) chainId,
            new PollingTransactionReceiptProcessor(web3j, 15_000, 30)
        );
    }
}
