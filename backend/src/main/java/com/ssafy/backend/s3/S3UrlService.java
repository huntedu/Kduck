package com.ssafy.backend.s3;


import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;

import java.time.Duration;

@Service
@RequiredArgsConstructor
public class S3UrlService {
    private final S3Presigner presigner;

    public String presignedGet(String bucket, String key, Duration ttl) {
        if (bucket == null || key == null) return null;
        var get = GetObjectRequest.builder().bucket(bucket).key(key).build();
        var pre = GetObjectPresignRequest.builder()
                .signatureDuration(ttl)
                .getObjectRequest(get)
                .build();
        return presigner.presignGetObject(pre).url().toString();
    }
}
