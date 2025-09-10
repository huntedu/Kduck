package com.ssafy.backend.s3;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class S3StorageService {

    private final S3Client s3;

    @Value("${app.s3.bucket.profile}")
    private String profileBucket;

    @Value("${app.s3.bucket.media}")
    private String mediaBucket;

    public record S3Ref(String bucket, String key) {}

    public S3Ref uploadProfileImage(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) throw new IllegalArgumentException("빈 이미지 파일");
        if (file.getContentType() == null || !file.getContentType().startsWith("image/")) {
            throw new IllegalArgumentException("이미지 파일만 허용");
        }
        String key = buildKey("profiles", file.getOriginalFilename());
        PutObjectRequest put = PutObjectRequest.builder()
                .bucket(profileBucket)
                .key(key)
                .contentType(file.getContentType())
                .build();
        s3.putObject(put, RequestBody.fromInputStream(file.getInputStream(), file.getSize()));
        return new S3Ref(profileBucket, key);
    }

    public S3Ref uploadCardVideo(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) throw new IllegalArgumentException("빈 동영상 파일");
        if (file.getContentType() == null || !file.getContentType().startsWith("video/")) {
            throw new IllegalArgumentException("동영상 파일만 허용");
        }
        String key = buildKey("media", file.getOriginalFilename());
        PutObjectRequest put = PutObjectRequest.builder()
                .bucket(mediaBucket)
                .key(key)
                .contentType(file.getContentType())
                .build();
        s3.putObject(put, RequestBody.fromInputStream(file.getInputStream(), file.getSize()));
        return new S3Ref(mediaBucket, key);
    }

    private String buildKey(String prefix, String original) {
        String clean = StringUtils.cleanPath(original == null ? "file" : original);
        LocalDate d = LocalDate.now();
        String base = "%s/%d/%02d/%02d/%s-%s".formatted(prefix, d.getYear(), d.getMonthValue(), d.getDayOfMonth(), UUID.randomUUID(), clean);
        return new String(base.getBytes(StandardCharsets.UTF_8), StandardCharsets.UTF_8);
    }
}
