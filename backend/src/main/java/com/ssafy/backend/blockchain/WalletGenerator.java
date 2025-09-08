package com.ssafy.backend.blockchain;

import org.web3j.crypto.ECKeyPair;
import org.web3j.crypto.Keys;
import org.web3j.crypto.Credentials;
import org.springframework.stereotype.Component;

@Component
public class WalletGenerator {

    public WalletInfo createWallet() throws Exception {
        // 랜덤 키 쌍 생성
        ECKeyPair keyPair = Keys.createEcKeyPair();
        Credentials credentials = Credentials.create(keyPair);

        // 결과 객체로 반환
        return new WalletInfo(
                credentials.getAddress(),
                keyPair.getPrivateKey().toString(16),
                keyPair.getPublicKey().toString(16)
        );
    }
}
