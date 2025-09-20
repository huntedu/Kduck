import org.web3j.protocol.Web3j;
import org.web3j.protocol.core.DefaultBlockParameterName;
import org.web3j.protocol.core.methods.response.EthCall;
import org.web3j.protocol.http.HttpService;
import org.web3j.tx.ClientTransactionManager;
import org.web3j.tx.ReadonlyTransactionManager;
import org.web3j.tx.gas.DefaultGasProvider;

import java.math.BigInteger;
import java.util.ArrayList;
import java.util.List;

@Service
public class NftVerification {

    private final Web3j web3j;
    private final Moment contract; // Web3j generated wrapper for Moment

    public NftVerification() {
        this.web3j = Web3j.build(new HttpService("https://mainnet.infura.io/v3/YOUR_INFURA_KEY"));
        // Read-only transaction manager since we only call view functions
        ReadonlyTransactionManager txManager = new ReadonlyTransactionManager(web3j, null);
        this.contract = Moment.load("CONTRACT_ADDRESS", web3j, txManager, new DefaultGasProvider());
    }

    public List<Long> verifyUserNfts(Long userId, String walletAddress, List<Long> tokenIdsFromDb) {
        List<Long> validTokenIds = new ArrayList<>();

        try {
            // 1차 검증: balanceOf 비교
            BigInteger balance = contract.balanceOf(walletAddress).send();
            if (balance.intValue() != tokenIdsFromDb.size()) {
                System.out.println("Balance mismatch for user " + userId);
                return validTokenIds;
            }

            // 2차 검증: ownerOf 체크
            for (Long tokenId : tokenIdsFromDb) {
                String owner = contract.ownerOf(BigInteger.valueOf(tokenId)).send();
                if (!owner.equalsIgnoreCase(walletAddress)) {
                    System.out.println("Owner mismatch for tokenId " + tokenId + " user " + userId);
                } else {
                    validTokenIds.add(tokenId);
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        return validTokenIds;
    }
}
