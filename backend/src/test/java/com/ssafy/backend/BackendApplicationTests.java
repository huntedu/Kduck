package com.ssafy.backend;

import org.junit.jupiter.api.Test;
import org.web3j.abi.FunctionEncoder;
import org.web3j.abi.TypeReference;
import org.web3j.abi.datatypes.Function;
import org.web3j.abi.datatypes.Address;
import org.web3j.abi.datatypes.generated.Uint256;
import org.web3j.protocol.Web3j;
import org.web3j.protocol.core.DefaultBlockParameterName;
import org.web3j.protocol.core.methods.request.Transaction;
import org.web3j.protocol.core.methods.response.EthCall;
import org.web3j.protocol.http.HttpService;

import java.math.BigInteger;
import java.util.List;

class BackendApplicationTests {

    @Test
    public void checkNftOwnersWithTiming() throws Exception {
        // Polygon Amoy Testnet RPC URL
        String rpcUrl = "https://rpc-amoy.polygon.technology/";
        Web3j web3j = Web3j.build(new HttpService(rpcUrl));

        String contractAddress = "0x5841108c77DdD36C75ecd610FfE00310d8AA47a9";

        for (int tokenId = 13; tokenId <= 17; tokenId++) {
            long start = System.currentTimeMillis();

            Function function = new Function(
                    "ownerOf",
                    List.of(new Uint256(BigInteger.valueOf(tokenId))),
                    List.of(new TypeReference<Address>() {})
            );

            String encodedFunction = FunctionEncoder.encode(function);
            EthCall response = web3j.ethCall(
                    Transaction.createEthCallTransaction(null, contractAddress, encodedFunction),
                    DefaultBlockParameterName.LATEST
            ).send();

            long end = System.currentTimeMillis();
            long duration = end - start;

            String result = response.getValue();
            if (result == null || result.equals("0x")) {
                System.out.println("Token " + tokenId + " 조회 실패. 소요시간: " + duration + "ms");
            } else {
                String ownerAddress = "0x" + result.substring(result.length() - 40);
                System.out.println("Token " + tokenId + " owner: " + ownerAddress + " (소요시간: " + duration + "ms)");
            }
        }
    }
}
