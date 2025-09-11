package com.ssafy.backend.blockchain;

import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.*;
import org.web3j.abi.FunctionEncoder;
import org.web3j.abi.datatypes.Address;
import org.web3j.abi.datatypes.Utf8String;
import org.web3j.abi.datatypes.generated.Bytes32;
import org.web3j.crypto.Credentials;
import org.web3j.crypto.Hash;
import org.web3j.crypto.RawTransaction;
import org.web3j.crypto.TransactionEncoder;
import org.web3j.protocol.Web3j;
import org.web3j.protocol.core.DefaultBlockParameterName;
import org.web3j.protocol.core.methods.response.*;
import org.web3j.protocol.http.HttpService;
import org.web3j.tx.response.PollingTransactionReceiptProcessor;
import org.web3j.utils.Numeric;

import java.math.BigInteger;
import java.util.*;
import java.util.concurrent.TimeUnit;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/mint")
@Component
public class Minting {

    // ==== 환경변수 ====
    @Value("${web3.rpc}")             private String rpc;
    @Value("${web3.pk}")              private String pk;
    @Value("${web3.momentAddress}")       private String contractAddr;
    @Value("${web3.chainId}")       private long chainId;                // Polygon Amoy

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

    @GetMapping("/mode")
    public Map<String, Object> mode() throws Exception {
        EthChainId id = web3j.ethChainId().send();
        return Map.of("mode", "WEB3",
                      "chainId", id.getChainId(),
                      "contract", contractAddr,
                      "from", creds.getAddress());
    }

    /** 단일 민팅 */
    @PostMapping
    public Map<String, Object> mintOne(@RequestParam(name="to") String to,
                                       @RequestParam(name="uri") String uri,
                                       @RequestParam(name="metahash") String metahash) throws Exception {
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
    @PostMapping("/transfer")
    public Map<String, Object> transfer(@RequestParam String from,
                                        @RequestParam String to,
                                        @RequestParam BigInteger tokenId) throws Exception {
        String data = FunctionEncoder.encode(new org.web3j.abi.datatypes.Function(
                "safeTransferFrom",
                List.of(new Address(from), new Address(to),
                        new org.web3j.abi.datatypes.generated.Uint256(tokenId)),
                List.of()
        ));

        EthSendTransaction sent = sendWithRetry(contractAddr, data, BigInteger.ZERO);
        if (sent.hasError()) {
            return Map.of("ok", false, "error", sent.getError().getMessage());
        }
        String txHash = sent.getTransactionHash();
        receipt.waitForTransactionReceipt(txHash);
        return Map.of("ok", true, "txHash", txHash, "from", from, "to", to, "tokenId", tokenId.toString());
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
