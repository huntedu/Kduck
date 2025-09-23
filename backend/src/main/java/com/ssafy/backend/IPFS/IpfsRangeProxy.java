package com.ssafy.backend.IPFS;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.apache.hc.client5.http.classic.methods.HttpGet;
import org.apache.hc.client5.http.impl.classic.CloseableHttpClient;
import org.apache.hc.core5.http.Header;
import org.apache.hc.core5.http.HttpEntity;
import org.springframework.stereotype.Component;

import java.io.InputStream;
import java.util.List;

@Component
public class IpfsRangeProxy {

  private final CloseableHttpClient http;
  public IpfsRangeProxy(CloseableHttpClient http) { this.http = http; }

  /**
   * 브라우저의 Range 요청을 상류(IPFS 게이트웨이)로 전달하고,
   * 필요 시 200 응답을 206 + Content-Range 로 보정해 스트리밍/시킹을 보장한다.
   */
  public void pipeRange(String cid, String path,
                        HttpServletRequest req, HttpServletResponse res) throws Exception {

    String clean = path.startsWith("/") ? path.substring(1) : path;
    String origin = "https://" + cid + ".ipfs.w3s.link/" + clean; // 사용할 게이트웨이

    HttpGet get = new HttpGet(origin);

    // 1) Range 전달 (없으면 최소한 bytes=0- 로 강제해 초기 재생/시킹 보장)
    String range = req.getHeader("Range");
    if (range != null && !range.isBlank()) {
      get.setHeader("Range", range);
    } else {
      get.setHeader("Range", "bytes=0-");
    }

    // 2) 압축 금지(원본 바이트 단위 유지) + keep-alive 힌트
    get.setHeader("Accept-Encoding", "identity");
    get.setHeader("Connection", "keep-alive");

    try (var upstream = http.execute(get)) {
      int status = upstream.getCode();
      HttpEntity entity = upstream.getEntity();
      long upstreamLen = (entity != null ? entity.getContentLength() : -1);

      // 3) 상류 헤더 중계
      for (String h : List.of(
          "Content-Type", "Content-Length",
          "Accept-Ranges", "Content-Range",
          "Cache-Control", "ETag", "Last-Modified"
      )) {
        Header hv = upstream.getFirstHeader(h);
        if (hv != null) res.setHeader(h, hv.getValue());
      }

      // 4) 200으로 내려오고 Content-Range가 없다면 206으로 보정
      boolean hasContentRange = res.getHeader("Content-Range") != null;
      if ((status == 200 || status == 206) && !hasContentRange && upstreamLen > 0) {
        // bytes=0- 형태로 요청했으니 전체 범위를 한 조각으로 간주
        res.setStatus(206);
        res.setHeader("Content-Range", "bytes 0-" + (upstreamLen - 1) + "/" + upstreamLen);
        res.setHeader("Content-Length", String.valueOf(upstreamLen));
      } else {
        // 상류 상태코드 그대로 사용 (200 or 206)
        res.setStatus(status);
      }

      // 5) 기본 보정 헤더
      if (res.getHeader("Accept-Ranges") == null) res.setHeader("Accept-Ranges", "bytes");
      if (res.getHeader("Content-Type") == null)   res.setHeader("Content-Type", "video/mp4");
      res.setHeader("Content-Disposition", "inline");

      // 6) 바디 스트림 전달
      if (entity != null) {
        try (InputStream in = entity.getContent()) {
          in.transferTo(res.getOutputStream());
        }
      }
    }
  }
}
