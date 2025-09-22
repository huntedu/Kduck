package com.ssafy.backend.IPFS;

// IpfsRangeProxy.java
import org.apache.hc.client5.http.classic.methods.HttpGet;
import org.apache.hc.client5.http.classic.methods.HttpHead;
import org.apache.hc.client5.http.impl.classic.CloseableHttpClient;
import org.apache.hc.client5.http.impl.classic.HttpClients;
import org.apache.hc.core5.http.Header;
import org.springframework.stereotype.Component;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.InputStream;
import java.util.List;

@Component
public class IpfsRangeProxy {

  private final CloseableHttpClient http;
  public IpfsRangeProxy(CloseableHttpClient http) { this.http = http; }

  /**
   * 게이트웨이에서 200/206 응답과 바디를 그대로 받아서 현재 응답에 흘려보냄.
   * 원본이 206을 줄 수 있다는 전제(당신 환경에서 206 확인됨).
   */
  public void pipeRange(String cid, String path,
                        HttpServletRequest req, HttpServletResponse res) throws Exception {

    String clean = path.startsWith("/") ? path.substring(1) : path;
    String origin = "https://" + cid + ".ipfs.w3s.link/" + clean; // 게이트웨이 고정

    HttpGet get = new HttpGet(origin);

    // 클라이언트 Range 그대로 전달 (시킹/초기재생 안정화)
    String range = req.getHeader("Range");
    if (range != null) get.setHeader("Range", range);

    // Keep-Alive 힌트
    get.setHeader("Connection", "keep-alive");

    try (var r = http.execute(get)) {
      // 200 또는 206 그대로 전달
      res.setStatus(r.getCode());

      // 중요 헤더 중계
      for (String h : List.of(
          "Content-Type", "Content-Length",
          "Accept-Ranges", "Content-Range",
          "Cache-Control", "ETag", "Last-Modified"
      )) {
        Header hv = r.getFirstHeader(h);
        if (hv != null) res.setHeader(h, hv.getValue());
      }

      // 브라우저 친화 기본값 보정
      if (res.getHeader("Accept-Ranges") == null) res.setHeader("Accept-Ranges", "bytes");
      if (res.getHeader("Content-Type") == null)   res.setHeader("Content-Type", "video/mp4");
      res.setHeader("Content-Disposition", "inline");

      if (r.getEntity() != null) {
        try (InputStream in = r.getEntity().getContent()) {
          in.transferTo(res.getOutputStream());
        }
      }
    }
  }
}

