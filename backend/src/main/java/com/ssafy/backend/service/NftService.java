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

import java.math.BigInteger;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NftService {

    private final NftRepository nftRepository;
    private final UserRepository userRepository;

    @Value("${web3.rpc}") private String rpcUrl;

    public List<Integer> verifyUserNfts(Integer userId) throws Exception {
        // 1. DB에서 tokenId 리스트 가져오기
        List<NftDtos.Verification> nftList = nftRepository.findIdInformByOwnerId(userId);
        if (nftList.isEmpty()) return List.of();

        // 2. 유저 지갑 주소 가져오기
        String walletAddress = userRepository.findWalletAddressById(userId);
        if (walletAddress == null) return List.of();

        Web3j web3j = Web3j.build(new HttpService(rpcUrl));
        List<Integer> verifiedIds = new ArrayList<>();

        for (NftDtos.Verification nft : nftList) {
            BigInteger tokenId = BigInteger.valueOf(nft.tokenId());

            // ownerOf 함수 호출
            Function function = new Function(
                    "ownerOf",
                    List.of(new Uint256(tokenId)),
                    List.of(new TypeReference<Address>() {})
            );

            String encodedFunction = FunctionEncoder.encode(function);
            EthCall response = web3j.ethCall(
                    Transaction.createEthCallTransaction(null, "<컨트랙트주소>", encodedFunction),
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
