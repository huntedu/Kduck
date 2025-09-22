package com.ssafy.backend.IPFS;

import com.ssafy.backend.IPFS.IpfsRangeProxy;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;

@RestController
public class IpfsProxyController {

    private final IpfsRangeProxy proxy;

    @Value("${app.backend-base-url:https://kduck.store}")
    private String backendBaseUrl;  

    public IpfsProxyController(IpfsRangeProxy proxy) {
        this.proxy = proxy;
    }

    // 실제 비디오를 스트리밍 해주는 엔드포인트
    @GetMapping("/ipfs-proxy/{cid}/{filename}/**")
    public void ipfsProxy(@PathVariable("cid") String cid,
                          HttpServletRequest req,
                          HttpServletResponse res) throws Exception {
        String path = req.getRequestURI().replaceFirst(".*/ipfs-proxy/" + cid + "/", "");
        proxy.pipeRange(cid, path, req, res);
    }

    // 👉 DTO 생성할 때 이 메서드로 절대 URL을 만들 수 있음
    public String buildProxyUrl(String cid, String filename) {
        String clean = filename.startsWith("/") ? filename.substring(1) : filename;
        return String.format("%s/ipfs-proxy/%s/%s", backendBaseUrl, cid, clean);
    }
}
