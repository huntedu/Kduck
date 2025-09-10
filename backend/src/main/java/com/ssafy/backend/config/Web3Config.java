package com.ssafy.backend.config;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.web3j.crypto.Credentials;
import org.web3j.protocol.Web3j;
import org.web3j.protocol.http.HttpService;
import org.web3j.tx.TransactionManager;
import org.web3j.tx.RawTransactionManager;
import org.web3j.tx.response.PollingTransactionReceiptProcessor;

@Configuration
@EnableConfigurationProperties(Web3Properties.class)
public class Web3Config {
  @Bean Web3j web3j(Web3Properties p) { return Web3j.build(new HttpService(p.getRpc())); }
  @Bean Credentials credentials(Web3Properties p){ return Credentials.create(p.getPrivateKey()); }
  @Bean TransactionManager txManager(Web3j w3, Credentials c, Web3Properties p){
    return new RawTransactionManager(w3, c, p.getChainId(),
      new PollingTransactionReceiptProcessor(w3, 15000, 30)); // 예: 15s, 30회
  }
}
