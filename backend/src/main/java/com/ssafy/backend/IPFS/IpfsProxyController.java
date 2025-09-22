package com.ssafy.backend.IPFS;

import com.ssafy.backend.IPFS.IpfsRangeProxy;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;

@RestController
public class IpfsProxyController {

    private final IpfsRangeProxy proxy;

    @Value("${app.backend-base-url:https://www.kduck.store/api}")
    private String backendBaseUrl;  

    public IpfsProxyController(IpfsRangeProxy proxy) {
        this.proxy = proxy;
    }

    // 실제 비디오를 스트리밍 해주는 엔드포인트
    @GetMapping("/ipfs-proxy/{cid}/{filename}")
    public void ipfsProxy(@PathVariable("cid") String cid,
                        @PathVariable("filename") String filename,
                        HttpServletRequest req,
                        HttpServletResponse res) throws Exception {
        proxy.pipeRange(cid, filename, req, res);
    }


    // 👉 DTO 생성할 때 이 메서드로 절대 URL을 만들 수 있음
    public String buildProxyUrl(String cid, String filename) {
        String clean = filename.startsWith("/") ? filename.substring(1) : filename;
        return String.format("%s/ipfs-proxy/%s/%s", backendBaseUrl, cid, clean);
    }
}
