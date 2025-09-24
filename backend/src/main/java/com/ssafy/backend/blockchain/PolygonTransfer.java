package com.ssafy.backend.blockchain;

import org.springframework.beans.factory.annotation.Value;
import org.web3j.crypto.Credentials;
import org.web3j.crypto.RawTransaction;
import org.web3j.crypto.TransactionEncoder;
import org.web3j.protocol.Web3j;
import org.web3j.protocol.core.DefaultBlockParameterName;
import org.web3j.protocol.core.methods.response.EthGetTransactionCount;
import org.web3j.protocol.core.methods.response.EthSendTransaction;
import org.web3j.protocol.http.HttpService;
import org.web3j.utils.Numeric;

import lombok.RequiredArgsConstructor;

import org.web3j.utils.Convert;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.BigInteger;

@Service
@RequiredArgsConstructor
public class PolygonTransfer {

    @Value("${web3.rpc}")       String rpcUrl;
    @Value("${web3.pk}")        String privateKey;
    @Value("${web3.chainId}")   Long chainId;

    public void basicFunds(String toAddress) throws Exception {

        // 기초 자본송금할 금액 (예: 0.1 POL)
        BigDecimal amountOfPol = BigDecimal.valueOf(0.1);

        Web3j web3j = Web3j.build(new HttpService(rpcUrl));
        Credentials credentials = Credentials.create(privateKey);

        // 보내는 계정의 nonce 조회
        EthGetTransactionCount ethGetTransactionCount = web3j.ethGetTransactionCount(
                credentials.getAddress(), DefaultBlockParameterName.LATEST).send();
        BigInteger nonce = ethGetTransactionCount.getTransactionCount();

        // 가스 관련 값
        BigInteger gasLimit = BigInteger.valueOf(21000);
        BigInteger gasPrice = web3j.ethGasPrice().send().getGasPrice();

        // 송금할 wei 단위 금액
        BigInteger value = Convert.toWei(amountOfPol, Convert.Unit.ETHER).toBigInteger();

        // 트랜잭션 생성
        RawTransaction rawTransaction = RawTransaction.createEtherTransaction(
                nonce, gasPrice, gasLimit, toAddress, value);

        // 트랜잭션 서명
        byte[] signedMessage = TransactionEncoder.signMessage(rawTransaction, chainId, credentials);
        String hexValue = Numeric.toHexString(signedMessage);

        // 트랜잭션 전송
        EthSendTransaction ethSendTransaction = web3j.ethSendRawTransaction(hexValue).send();

        if (ethSendTransaction.hasError()) {
            System.out.println("Transaction Error: " + ethSendTransaction.getError().getMessage());
        } else {
            System.out.println("Transaction Hash: " + ethSendTransaction.getTransactionHash());
        }
    }
}
