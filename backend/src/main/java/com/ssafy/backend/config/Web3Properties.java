package com.ssafy.backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import lombok.Getter;
import lombok.Setter;

@ConfigurationProperties(prefix = "web3")
@Getter @Setter
public class Web3Properties {
  private String rpc;
  private String privateKey;
  private String momentAddress;   // NFT 컨트랙트
  private long chainId;
}