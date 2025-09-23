package com.ssafy.backend.IPFS;

import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.apache.hc.client5.http.classic.methods.HttpPost;
import org.apache.hc.client5.http.classic.methods.HttpPut;
import org.apache.hc.client5.http.config.RequestConfig;
import org.apache.hc.client5.http.impl.classic.CloseableHttpClient;
import org.apache.hc.client5.http.impl.classic.HttpClients;
import org.apache.hc.core5.http.ContentType;
import org.apache.hc.core5.http.HttpEntity;
import org.apache.hc.core5.http.io.entity.EntityUtils;
import org.apache.hc.core5.http.io.entity.InputStreamEntity;
import org.apache.hc.core5.http.io.entity.StringEntity;
import org.apache.hc.core5.util.Timeout;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import lombok.RequiredArgsConstructor;

/**
 * Storacha HTTP Bridge 연동:
 * - 권장 흐름: store/add(link=bagCid,size) → presigned(URL, headers) → PUT CAR
 * - (선택) upload/add(root,size[,shards]) 로 루트/샤드 등록
 */
@Service
@RequiredArgsConstructor
public class IPFSService {

  @Value("${storacha.bridge.url}")         String bridgeUrl; // ex) https://up.storacha.network/bridge
  @Value("${storacha.space.did}")          String spaceDid;  // ex) did:key:xxxx
  @Value("${storacha.auth.authorization}") String authz;
  @Value("${storacha.auth.secret}")        String secret;
  @Value("${ipfs.gatewayBase:https://w3s.link/ipfs}")
  private String ipfsGatewayBase;
  @Value("${ipfs.subdomainHost:w3s.link}")
  private String ipfsSubdomainHost; 

  private final ObjectMapper mapper;
  private CloseableHttpClient http;

  /** ----- 공용 유틸 ----- */
  private static boolean isCidV1Base32(String cid) {
      // base32 소문자 + 숫자, 보통 'b' 로 시작 (간단 체크)
      // 너무 엄격할 필요 없이, 서브도메인용으로 안전한지 가볍게 확인
      return cid != null && cid.length() > 0 && cid.matches("^[a-z2-7]+$");
  }

  private static String encodePathPreservingSlashes(String raw) {
      if (raw == null || raw.isBlank()) return "";
      String[] segs = raw.split("/");
      StringBuilder sb = new StringBuilder();
      for (int i = 0; i < segs.length; i++) {
          if (i > 0) sb.append('/');
          try {
              // 공백은 %20로, + 방지
              sb.append(java.net.URLEncoder.encode(segs[i], java.nio.charset.StandardCharsets.UTF_8)
                      .replace("+", "%20"));
          } catch (Exception e) {
              sb.append(segs[i]);
          }
      }
      return sb.toString();
  }

  private String toPathStyleUrl(String cid, String restPath) {
      String base = ipfsGatewayBase.endsWith("/")
              ? ipfsGatewayBase.substring(0, ipfsGatewayBase.length() - 1)
              : ipfsGatewayBase;
      if (restPath == null || restPath.isBlank()) {
          return base + "/" + cid;
      }
      return base + "/" + cid + "/" + encodePathPreservingSlashes(restPath);
  /** ----- 공용 유틸 ----- */
  private static boolean isCidV1Base32(String cid) {
      // base32 소문자 + 숫자, 보통 'b' 로 시작 (간단 체크)
      // 너무 엄격할 필요 없이, 서브도메인용으로 안전한지 가볍게 확인
      return cid != null && cid.length() > 0 && cid.matches("^[a-z2-7]+$");
  }

  private static String encodePathPreservingSlashes(String raw) {
      if (raw == null || raw.isBlank()) return "";
      String[] segs = raw.split("/");
      StringBuilder sb = new StringBuilder();
      for (int i = 0; i < segs.length; i++) {
          if (i > 0) sb.append('/');
          try {
              // 공백은 %20로, + 방지
              sb.append(java.net.URLEncoder.encode(segs[i], java.nio.charset.StandardCharsets.UTF_8)
                      .replace("+", "%20"));
          } catch (Exception e) {
              sb.append(segs[i]);
          }
      }
      return sb.toString();
  }

  private String toPathStyleUrl(String cid, String restPath) {
      String base = ipfsGatewayBase.endsWith("/")
              ? ipfsGatewayBase.substring(0, ipfsGatewayBase.length() - 1)
              : ipfsGatewayBase;
      if (restPath == null || restPath.isBlank()) {
          return base + "/" + cid;
      }
      return base + "/" + cid + "/" + encodePathPreservingSlashes(restPath);
  }

  // CID만 받는 버전: 서브도메인 URL로
  public String toIpfsUrl(String cid) {
      if (cid == null || cid.isBlank()) return null;

      // 이미 완전한 URL이 넘어온 경우 그대로 반환 (보수적으로)
      if (cid.startsWith("http://") || cid.startsWith("https://")) return cid;

      // v1 base32면 서브도메인 사용
      if (isCidV1Base32(cid)) {
          return "https://" + cid + ".ipfs." + ipfsSubdomainHost;
      }

      // v0(Qm...) 등: 일단 경로형으로 폴백 (나중에 v1 변환 붙이면 서브도메인 사용 가능)
      return toPathStyleUrl(cid, null);
  }

  // 디렉터리 CID + 파일(경로) 받는 버전: 서브도메인 URL로
  public String toIpfsUrl(String cid, String filename) {
      if (cid == null || cid.isBlank()) return null;
      if (filename == null || filename.isBlank()) {
          return toIpfsUrl(cid);
      }
      String fname = filename.startsWith("/") ? filename.substring(1) : filename;

      // 이미 완전한 URL이면(실수 방지) 그대로
      if (cid.startsWith("http://") || cid.startsWith("https://")) {
          // cid에 이미 전체 URL이 들어온 특이 케이스면 filename만 안전하게 붙임
          String base = cid.endsWith("/") ? cid.substring(0, cid.length() - 1) : cid;
          return base + "/" + encodePathPreservingSlashes(fname);
      }

      if (isCidV1Base32(cid)) {
          return "https://" + cid + ".ipfs." + ipfsSubdomainHost + "/" + encodePathPreservingSlashes(fname);
      }

      // v0(Qm...) 등은 경로형 폴백
      return toPathStyleUrl(cid, fname);
      if (cid == null || cid.isBlank()) return null;
      if (filename == null || filename.isBlank()) {
          return toIpfsUrl(cid);
      }
      String fname = filename.startsWith("/") ? filename.substring(1) : filename;

      // 이미 완전한 URL이면(실수 방지) 그대로
      if (cid.startsWith("http://") || cid.startsWith("https://")) {
          // cid에 이미 전체 URL이 들어온 특이 케이스면 filename만 안전하게 붙임
          String base = cid.endsWith("/") ? cid.substring(0, cid.length() - 1) : cid;
          return base + "/" + encodePathPreservingSlashes(fname);
      }

      if (isCidV1Base32(cid)) {
          return "https://" + cid + ".ipfs." + ipfsSubdomainHost + "/" + encodePathPreservingSlashes(fname);
      }

      // v0(Qm...) 등은 경로형 폴백
      return toPathStyleUrl(cid, fname);
  }

  @PostConstruct
  void init() {
    RequestConfig rc = RequestConfig.custom()
        .setConnectTimeout(Timeout.ofSeconds(10))
        .setConnectionRequestTimeout(Timeout.ofSeconds(10))
        .setResponseTimeout(Timeout.ofSeconds(120))
        .build();

    this.http = HttpClients.custom()
        .setDefaultRequestConfig(rc)
        .build();
  }

  @PreDestroy
  void close() {
    try { if (http != null) http.close(); } catch (Exception ignore) {}
  }

  // --------------------------------------------------
  // High level helper (패킹+업로드 일괄)
  // --------------------------------------------------

  /**
   * 단일 파일/디렉터리 업로드:
   *  1) ipfs-car pack → rootCid, carPath, size
   *  2) ipfs-car hash → bagCid
   *  3) store/add → presigned
   *  4) PUT CAR
   *  5) (선택) upload/add 등록
   */
  public UploadResult uploadSingle(Path input) throws Exception {
    // 1) pack
    Path carTmp = Files.createTempFile("upload-", ".car");
    var pack = ExecUtils.packWithIpfsCar(input, carTmp);

    // 2) bagCID
    String bagCid = ExecUtils.hashCar(pack.carPath());

    // 3) store/add → presigned
    var storeResp = storeAdd(bagCid, pack.carSizeBytes());
    var presigned = extractPresignedFromStoreAdd(storeResp);

    // 4) PUT CAR
    int code = putCar(presigned.url(), presigned.headers(), pack.carPath());
    if (code < 200 || code >= 300) {
      throw new IllegalStateException("CAR PUT 실패: HTTP " + code);
    }

    // 5) (선택) upload/add (단일 CAR이면 shards 비움)
    var uploadResp = uploadAdd(pack.rootCid(), pack.carSizeBytes(), List.of());

    return new UploadResult(pack.rootCid(), bagCid, code, storeResp, uploadResp);
  }

  // --------------------------------------------------
  // Raw bridge calls
  // --------------------------------------------------

  /** store/add — bagCID(link=bag…), size(bytes) → presigned URL/headers 포함 응답(JSON array) */
  public List<Map<String,Object>> storeAdd(String bagCid, long size) throws Exception {
    String payload = """
      {"tasks":[
        ["store/add","%s",{"link":{"/":"%s"},"size":%d}]
      ]}
      """.formatted(spaceDid, bagCid, size);

    HttpPost post = new HttpPost(bridgeUrl);
    addAuthHeaders(post);
    post.setEntity(new StringEntity(payload, ContentType.APPLICATION_JSON));

    HttpResult r = exec(post);
    if (r.code() < 200 || r.code() >= 300) {
      throw new IllegalStateException("store/add 실패: code=" + r.code() + " body=" + r.body());
    }
    return mapper.readValue(r.body(), new TypeReference<List<Map<String,Object>>>() {});
  }

  /**
   * upload/add — 루트/사이즈(+shards) 등록 (shards 없으면 단일 업로드 등록)
   */
  public List<Map<String,Object>> uploadAdd(String rootCid, long sizeBytes, List<String> shardCids) throws Exception {
    String shardsJson = (shardCids == null || shardCids.isEmpty())
        ? "\"shards\":[]"
        : "\"shards\":[" + String.join(",", shardCids.stream()
            .map(s -> "{\"/\":\"" + s + "\"}").toList()) + "]";

    String payload = """
      {"tasks":[
        ["upload/add","%s",{"root":{"/":"%s"},"size":%d,%s}]
      ]}
      """.formatted(spaceDid, rootCid, sizeBytes, shardsJson);

    HttpPost post = new HttpPost(bridgeUrl);
    addAuthHeaders(post);
    post.setEntity(new StringEntity(payload, ContentType.APPLICATION_JSON));

    HttpResult r = exec(post);
    if (r.code() < 200 || r.code() >= 300) {
      throw new IllegalStateException("upload/add 실패: code=" + r.code() + " body=" + r.body());
    }
    return mapper.readValue(r.body(), new TypeReference<List<Map<String,Object>>>() {});
  }

  // --------------------------------------------------
  // Response parsing
  // --------------------------------------------------

  /**
   * store/add 응답(JSON array)에서 presigned URL/headers 추출
   * 보편 구조: results[0].p.out.ok.{status,url,headers}
   */
  @SuppressWarnings("unchecked")
  public Presigned extractPresignedFromStoreAdd(List<Map<String,Object>> arr) {
    if (arr == null || arr.isEmpty()) {
      throw new IllegalStateException("Invalid response: empty array");
    }
    Map<String,Object> first = arr.get(0);
    Map<String,Object> p = (Map<String,Object>) first.get("p");
    if (p == null) throw new IllegalStateException("Invalid response: missing p");

    Map<String,Object> out = (Map<String,Object>) p.get("out");
    if (out == null) throw new IllegalStateException("Invalid response: missing p.out");

    Map<String,Object> ok = (Map<String,Object>) out.get("ok");
    if (ok == null) throw new IllegalStateException("Invalid response: missing p.out.ok");

    String status = (String) ok.get("status"); // 보통 "upload"
    String url = (String) ok.get("url");
    Map<String,String> headers = (Map<String,String>) ok.get("headers");

    if (!"upload".equalsIgnoreCase(status) || url == null || headers == null) {
      throw new IllegalStateException("presigned 누락 (status=" + status + ", url/headers 확인)");
    }
    return new Presigned(url, headers);
  }

  // --------------------------------------------------
  // HTTP PUT
  // --------------------------------------------------

  /** presigned URL로 CAR PUT (브리지가 요구한 헤더 그대로) */
  public int putCar(String url, Map<String,String> headers, Path carPath) throws Exception {
      HttpPut put = new HttpPut(url);

      // presigned 헤더 중 중복/전송계층 헤더는 필터링
      for (Map.Entry<String,String> e : headers.entrySet()) {
          String k = e.getKey();
          if (k == null) continue;
          if (k.equalsIgnoreCase("content-length")) continue;   // 엔티티가 자동 설정
          if (k.equalsIgnoreCase("content-type")) continue;     // 아래에서 엔티티로 지정
          if (k.equalsIgnoreCase("content-encoding")) continue;
          if (k.equalsIgnoreCase("transfer-encoding")) continue;
          if (k.equalsIgnoreCase("host")) continue;
          if (k.equalsIgnoreCase("connection")) continue;
          if (k.equalsIgnoreCase("expect")) continue;
          put.addHeader(k, e.getValue());
      }

      try (InputStream in = Files.newInputStream(carPath)) {
          // 길이를 아는 엔티티 → HttpClient가 Content-Length를 1개만 세팅
          put.setEntity(new InputStreamEntity(in, Files.size(carPath), ContentType.APPLICATION_OCTET_STREAM));
          HttpResult r = exec(put);
          System.out.println("[putCar] code=" + r.code() + " body=" + r.body());
          return r.code(); // 200/204 expected
      }
  }

  // IPFSService.java
  public Optional<Presigned> tryExtractPresignedFromStoreAdd(List storeResp) {
      try {
          return Optional.of(extractPresignedFromStoreAdd(storeResp));
      } catch (IllegalStateException e) {
          // 기존 extractPresignedFromStoreAdd는 presigned 없으면 예외를 던짐.
          // 여기서 status==done 등의 케이스는 빈 Optional로 돌려준다.
          String status = readStoreStatusSafely(storeResp); // 아래 유틸
          if ("done".equalsIgnoreCase(status)) return Optional.empty();
          // queued/executing일 수도 있으므로 Optional.empty() 를 반환하고
          // 서비스에서 폴링할지 즉시 스킵할지 선택하게 한다.
          return Optional.empty();
      }
  }

  // 응답에서 status를 꺼내는 안전한 파서(구조에 따라 알맞게 구현)
  public String readStoreStatusSafely(Object storeResp) {
      try {
          // 예시: Map으로 내려온다고 가정
          if (storeResp instanceof java.util.Map<?,?> m) {
              Object st = m.get("status");
              return st == null ? "" : String.valueOf(st);
          }
          // Jackson JsonNode 등을 쓰는 경우 그에 맞춰 파싱
          return "";
      } catch (Exception ignore) {
          return "";
      }
  }
  // --------------------------------------------------
  // Internals
  // --------------------------------------------------

  private void addAuthHeaders(HttpPost post) {
    post.addHeader("Authorization", authz);
    post.addHeader("X-Auth-Secret", secret);
    post.addHeader("Content-Type", "application/json");
  }

  private record HttpResult(int code, String body) {}

  private HttpResult exec(org.apache.hc.client5.http.classic.methods.HttpUriRequestBase req) throws Exception {
    return http.execute(req, resp -> {
      int code = resp.getCode();
      HttpEntity entity = resp.getEntity();
      String body = entity != null ? EntityUtils.toString(entity) : "";
      return new HttpResult(code, body);
    });
  }

  // --------------------------------------------------
  // DTOs
  // --------------------------------------------------

  public record UploadResult(
      String rootCid,
      String bagCid,
      int putCode,
      List<Map<String,Object>> storeAddResponse,
      List<Map<String,Object>> uploadAddResponse
  ) {}

  public record Presigned(String url, Map<String,String> headers) {}
}
