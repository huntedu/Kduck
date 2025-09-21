package com.ssafy.backend.service;

import com.ssafy.backend.dto.NftDtos;
import com.ssafy.backend.repository.NftRepository;
import com.ssafy.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.web3j.abi.FunctionEncoder;
import org.web3j.abi.TypeReference;
import org.web3j.abi.datatypes.Function;
import org.web3j.abi.datatypes.Address;
import org.web3j.abi.datatypes.generated.Uint256;
import org.web3j.protocol.Web3j;
import org.web3j.protocol.core.DefaultBlockParameterName;
import org.web3j.protocol.core.methods.request.Transaction;
import org.web3j.protocol.http.HttpService;
import org.web3j.protocol.core.methods.response.EthCall;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NftService {

    private final NftRepository nftRepository;
    private final UserRepository userRepository;

    @Value("${web3.rpc}") private String rpcUrl;
    @Value("${web3.momentAddress}") private String contractAddress;

    public List<Long> verifyUserNfts(Integer userId) throws Exception {

        List<NftDtos.Verification> nftList = nftRepository.findIdInformByOwnerId(userId);
        if (nftList.isEmpty()) return List.of();

        String walletAddress = userRepository.findWalletAddressById(userId);
        if (walletAddress == null) return List.of();

        // 디버깅용
//        System.out.println(walletAddress);

        Web3j web3j = Web3j.build(new HttpService(rpcUrl));
        List<Long> verifiedIds = new ArrayList<>();

        for (NftDtos.Verification nft : nftList) {
            Long tokenId = Long.parseLong(nft.tokenId());

            // ownerOf 함수 호출
            Function function = new Function(
                    "ownerOf",
                    List.of(new Uint256(tokenId)),
                    List.of(new TypeReference<Address>() {})
            );

            String encodedFunction = FunctionEncoder.encode(function);
            EthCall response = web3j.ethCall(
                    Transaction.createEthCallTransaction(null, contractAddress, encodedFunction),
                    DefaultBlockParameterName.LATEST
            ).send();

            String result = response.getValue();

            if (result != null && !result.equals("0x")) {
                String ownerAddress = "0x" + result.substring(result.length() - 40);

                // 3. owner와 유저 지갑 주소가 일치하면 id 추가
                if (ownerAddress.equalsIgnoreCase(walletAddress)) {
                    verifiedIds.add(nft.id());
                }
            }
        }

        return verifiedIds;
    }
}
