package com.ssafy.backend.blockchain;

import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.web3j.abi.FunctionEncoder;
import org.web3j.abi.FunctionReturnDecoder;
import org.web3j.abi.TypeReference;
import org.web3j.abi.datatypes.Address;
import org.web3j.abi.datatypes.Bool;
import org.web3j.abi.datatypes.Utf8String;
import org.web3j.abi.datatypes.generated.Bytes32;
import org.web3j.abi.datatypes.generated.Uint256;
import org.web3j.crypto.Credentials;
import org.web3j.crypto.Hash;
import org.web3j.crypto.RawTransaction;
import org.web3j.crypto.TransactionEncoder;
import org.web3j.protocol.Web3j;
import org.web3j.protocol.core.DefaultBlockParameterName;
import org.web3j.protocol.core.methods.request.Transaction;
import org.web3j.protocol.core.methods.response.*;
import org.web3j.protocol.http.HttpService;
import org.web3j.tx.response.PollingTransactionReceiptProcessor;
import org.web3j.utils.Numeric;

import java.math.BigInteger;
import java.util.*;
import java.util.regex.Pattern;

@Component
public class Minting {

    // ==== 환경변수 ====
    @Value("${web3.rpc}")             private String rpc;
    @Value("${web3.pk}")              private String pk;
    @Value("${web3.momentAddress}")       private String contractAddr;
    @Value("${web3.chainId}")       private long chainId;                // Polygon Amoy
    @Value("${web3.operator}")      private String operator;  //관리자 지갑 주소

    // ==== EIP-1559 기본값 ====
    @Value("${GAS_LIMIT:500000}")     private BigInteger gasLimit;
    @Value("${MAX_FEE_GWEI:40}")      private long maxFeeGweiDefault;      // 레거시 fallback
    @Value("${PRIORITY_FEE_GWEI:35}") private long priorityFeeGweiDefault; // tip 바닥값(gwei)

    private Web3j web3j;
    private Credentials creds;
    private PollingTransactionReceiptProcessor receipt;

    private static final String TRANSFER_SIG = Hash.sha3String("Transfer(address,address,uint256)");
    private static final Pattern MIN_NEEDED_RE = Pattern.compile("minimum needed (\\d+)");

    @PostConstruct
    public void init() {
        web3j = Web3j.build(new HttpService(rpc));
        creds = Credentials.create(pk);
        // 1.5초 간격, 최대 40회(≈60초) 대기
        receipt = new PollingTransactionReceiptProcessor(web3j, 1500, 40);
    }

    /** 단일 민팅 */
    public Map<String, Object> mintOne(String to, String uri, String metahash) {
        try {
            String data = FunctionEncoder.encode(new org.web3j.abi.datatypes.Function(
                    "mint",
                    List.of(new Address(to), new Utf8String(uri), new Bytes32(Numeric.hexStringToByteArray(metahash))),
                    List.of()
        ));

        EthSendTransaction sent = sendWithRetry(contractAddr, data, BigInteger.ZERO);
        if (sent.hasError()) {
            return Map.of("ok", false, "error", sent.getError().getMessage());
        }
        String txHash = sent.getTransactionHash();
        TransactionReceipt r = receipt.waitForTransactionReceipt(txHash);
        String tokenId = extractTokenIdFromReceipt(r).orElse("unknown");
        return Map.of("ok", true, "txHash", txHash, "tokenId", tokenId, "to", to, "tokenUri", uri, "tokenHash", metahash);
        } catch (Exception e) {
                return Map.of("ok", false, "error", "MINT_INTERNAL_ERROR: " + e.getMessage());
        }
    }    

    /* 배치 민팅 
    @PostMapping("/batch")
    public Map<String, Object> mintBatch(@RequestParam String to, @RequestBody List<String> uris) throws Exception {
        List<Map<String, Object>> results = new ArrayList<>();
        for (String uri : uris) {
            results.add(mintOne(to, uri));
            TimeUnit.MILLISECONDS.sleep(300); // RPC rate limit 완화
        }
        return Map.of("count", results.size(), "results", results);
    } */

    /** 전송 (safeTransferFrom) */
    public String transfer(String from, String to, BigInteger tokenId, String ownerPkOrNull) throws Exception {
        if (ownerPkOrNull != null && !ownerPkOrNull.isBlank()) {
            approveAllIfNeeded(ownerPkOrNull, from); // 필요 시 승인 + 대기
        }
        String data = FunctionEncoder.encode(new org.web3j.abi.datatypes.Function(
                "safeTransferFrom",
                List.of(new Address(from), new Address(to), new Uint256(tokenId)),
                List.of()
        ));
        EthSendTransaction sent = sendWithRetry(contractAddr, data, BigInteger.ZERO);
        if (sent.hasError()) throw new RuntimeException("transfer error: " + sent.getError().getMessage());
        String txHash = sent.getTransactionHash();
        receipt.waitForTransactionReceipt(txHash);
        return txHash;
    }

    public boolean isApprovedForAllInternal(String ownerAddr) throws Exception {
        return isApprovedForAll(ownerAddr, operator);
    }

    public String approveAllIfNeeded(String ownerPk, String ownerAddr) throws Exception {
        if (isApprovedForAllInternal(ownerAddr)) return null;
        EthSendTransaction tx = setApprovalForAll(ownerPk, operator, true);
        if (tx.hasError()) throw new RuntimeException("approveAll error: " + tx.getError().getMessage());
        String txHash = tx.getTransactionHash();
        receipt.waitForTransactionReceipt(txHash);
        return txHash;
    }

    /** view: isApprovedForAll(owner, operator) -> bool */
    private boolean isApprovedForAll(String owner, String operatorAddr) throws Exception {
        var fn = new org.web3j.abi.datatypes.Function(
                "isApprovedForAll",
                List.of(new Address(owner), new Address(operatorAddr)),
                List.of(new TypeReference<Bool>() {})
        );
        String data = FunctionEncoder.encode(fn);
        EthCall call = web3j.ethCall(
                Transaction.createEthCallTransaction(owner, contractAddr, data),
                DefaultBlockParameterName.LATEST
        ).send();

        var outs = FunctionReturnDecoder.decode(call.getValue(), fn.getOutputParameters());
        return !outs.isEmpty() && ((Bool) outs.get(0)).getValue();
    }

    /** tx: setApprovalForAll(operator, approved) — 반드시 ‘소유자’ 키로 서명 */
    private EthSendTransaction setApprovalForAll(String ownerPk, String operatorAddr, boolean approved) throws Exception {
        Credentials ownerCred = Credentials.create(ownerPk);

        var fn = new org.web3j.abi.datatypes.Function(
                "setApprovalForAll",
                List.of(new Address(operatorAddr), new Bool(approved)),
                List.of()
        );
        String data = FunctionEncoder.encode(fn);

        BigInteger nonce = web3j.ethGetTransactionCount(ownerCred.getAddress(), DefaultBlockParameterName.PENDING)
                .send().getTransactionCount();

        BigInteger baseFee  = latestBaseFee();
        BigInteger priority = pickPriorityFee();
        BigInteger maxFee   = (baseFee == null) ? gwei(maxFeeGweiDefault)
                : baseFee.multiply(BigInteger.valueOf(2)).add(priority);

        RawTransaction raw = RawTransaction.createTransaction(
                chainId, nonce, gasLimit, contractAddr, BigInteger.ZERO, data, priority, maxFee
        );
        byte[] signed = TransactionEncoder.signMessage(raw, chainId, ownerCred);
        return web3j.ethSendRawTransaction(Numeric.toHexString(signed)).send();
    }

    // ===================== 가스/트랜잭션 유틸 =====================

    /** “minimum needed …” 에러면 해당 값+1 gwei로 재시도 */
    private EthSendTransaction sendWithRetry(String to, String data, BigInteger value) throws Exception {
        EthSendTransaction first = sendEip1559Tx(to, data, value, null);
        if (!first.hasError()) return first;

        String msg = first.getError().getMessage();
        var m = MIN_NEEDED_RE.matcher(msg);
        if (m.find()) {
            BigInteger minTipWei = new BigInteger(m.group(1));
            BigInteger bump = minTipWei.add(gwei(1));          // +1 gwei
            return sendEip1559Tx(to, data, value, bump);
        }
        return first;
    }

    /**
     * EIP-1559 타입2 트랜잭션 생성/서명/전송 (Web3j 4.10.3 호환)
     * @param overridePriorityWei null이면 RPC 추천값/환경값 사용
     */
    private EthSendTransaction sendEip1559Tx(String to, String data, BigInteger value,
                                             BigInteger overridePriorityWei) throws Exception {
        // 1) nonce
        BigInteger nonce = web3j.ethGetTransactionCount(
                creds.getAddress(), DefaultBlockParameterName.PENDING).send().getTransactionCount();

        // 2) 수수료: baseFee + priorityFee
        BigInteger baseFee   = latestBaseFee();              // eth_feeHistory 기반
        BigInteger priority  = (overridePriorityWei != null) ? overridePriorityWei : pickPriorityFee();
        BigInteger maxFee    = (baseFee == null)
                ? gwei(maxFeeGweiDefault)                   // 레거시 fallback
                : baseFee.multiply(BigInteger.valueOf(2)).add(priority); // 2*base + tip (권장) :contentReference[oaicite:2]{index=2}

        // 3) 타입2 트랜잭션 생성 (EIP-1559) – 4.10.x에서 지원되는 오버로드
        RawTransaction rawTx = RawTransaction.createTransaction(
                chainId, nonce, gasLimit, to, value, data, priority, maxFee
        );

        // 4) 서명 & 전송 (EIP-155/체인ID 포함 서명) :contentReference[oaicite:3]{index=3}
        byte[] signed = TransactionEncoder.signMessage(rawTx, chainId, creds);
        return web3j.ethSendRawTransaction(Numeric.toHexString(signed)).send();
    }

    /** RPC 추천 tip과 fallback(환경값) 중 큰 값 선택 (4.10.x에서 제공) */
    private BigInteger pickPriorityFee() throws Exception {
        BigInteger suggested = web3j.ethMaxPriorityFeePerGas().send().getMaxPriorityFeePerGas(); // :contentReference[oaicite:4]{index=4}
        BigInteger fallback  = gwei(priorityFeeGweiDefault);
        if (suggested != null && suggested.compareTo(fallback) > 0) return suggested;
        return fallback;
    }

    /** 최근 블록의 baseFee – eth_feeHistory 사용 (EIP-1559 체인) */
    private BigInteger latestBaseFee() {
        try {
            EthFeeHistory hist = web3j.ethFeeHistory(
                    1, DefaultBlockParameterName.LATEST, Collections.<Double>emptyList()
            ).send();
            List<BigInteger> baseFees = hist.getFeeHistory().getBaseFeePerGas();
            if (baseFees == null || baseFees.isEmpty()) return null;
            return baseFees.get(baseFees.size() - 1);
        } catch (Exception e) {
            return null; // 못 구하면 레거시 처리
        }
    }

    private Optional<String> extractTokenIdFromReceipt(TransactionReceipt r) {
        if (r == null || r.getLogs() == null) return Optional.empty();
        for (Log log : r.getLogs()) {
            List<String> topics = log.getTopics();
            if (topics == null || topics.size() < 4) continue;
            if (TRANSFER_SIG.equalsIgnoreCase(topics.get(0))) {
                String hex = topics.get(3);
                try { return Optional.of(new BigInteger(hex.substring(2), 16).toString()); }
                catch (Exception ignore) {}
            }
        }
        return Optional.empty();
    }

    private static BigInteger gwei(long g) {
        return BigInteger.valueOf(g).multiply(BigInteger.valueOf(1_000_000_000L));
    }
}
