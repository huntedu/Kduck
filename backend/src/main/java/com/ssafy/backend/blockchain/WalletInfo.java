package com.ssafy.backend.blockchain;

import lombok.Getter;

@Getter
public class WalletInfo {
    private final String address;
    private final String privateKey;
    private final String publicKey;

    public WalletInfo(String address, String privateKey, String publicKey) {
        this.address = address;
        this.privateKey = privateKey;
        this.publicKey = publicKey;
    }

    public String getAddress() {
        return address;
    }

    public String getPrivateKey() {
        return privateKey;
    }

    public String getPublicKey() {
        return publicKey;
    }
}