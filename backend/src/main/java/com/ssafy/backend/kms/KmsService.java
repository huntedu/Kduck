package com.ssafy.backend.kms;

import org.springframework.stereotype.Component;
import software.amazon.awssdk.services.kms.KmsClient;
import software.amazon.awssdk.services.kms.model.EncryptRequest;
import software.amazon.awssdk.services.kms.model.DecryptRequest;

import java.nio.ByteBuffer;
import java.util.Base64;

@Component
public class KmsService {
    private final KmsClient kmsClient;
    private final String keyId = "arn:aws:kms:ap-northeast-2:123456789012:key/abcd-1234..."; 
    // NOTE: 환경변수나 설정파일에서 주입하는 게 안전

    public KmsService(KmsClient kmsClient) {
        this.kmsClient = kmsClient;
    }

    public String encrypt(String plainText) {
        ByteBuffer plaintextBuffer = ByteBuffer.wrap(plainText.getBytes());
        EncryptRequest req = EncryptRequest.builder()
                .keyId(keyId)
                .plaintext(plaintextBuffer)
                .build();
        ByteBuffer encrypted = kmsClient.encrypt(req).ciphertextBlob();
        return Base64.getEncoder().encodeToString(encrypted.array());
    }

    public String decrypt(String cipherTextBase64) {
        byte[] cipherBytes = Base64.getDecoder().decode(cipherTextBase64);
        DecryptRequest req = DecryptRequest.builder()
                .ciphertextBlob(ByteBuffer.wrap(cipherBytes))
                .build();
        ByteBuffer plain = kmsClient.decrypt(req).plaintext();
        return new String(plain.array()).trim();
    }
}
