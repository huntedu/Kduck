package com.ssafy.backend.kms;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import software.amazon.awssdk.core.SdkBytes;
import software.amazon.awssdk.services.kms.KmsClient;
import software.amazon.awssdk.services.kms.model.EncryptRequest;
import software.amazon.awssdk.services.kms.model.DecryptRequest;
import software.amazon.awssdk.services.kms.model.KmsException;

import java.util.Base64;

@Component
public class KmsService {
    private final KmsClient kmsClient;
    private final String keyId;

    public KmsService(KmsClient kmsClient, @Value("${app.kms.master-key}") String keyId) {
        this.kmsClient = kmsClient;
        this.keyId = keyId;
    }

    public String encrypt(String plainText) {
        try {
            SdkBytes plainBytes = SdkBytes.fromByteArray(plainText.getBytes());
            var request = EncryptRequest.builder()
                    .keyId(keyId)
                    .plaintext(plainBytes)
                    .build();

            SdkBytes encryptedBytes = kmsClient.encrypt(request).ciphertextBlob();
            return Base64.getEncoder().encodeToString(encryptedBytes.asByteArray());
        } catch (KmsException e) {
            throw new IllegalStateException("KMS encrypt failed", e);
        }
    }

    public String decrypt(String cipherTextBase64) {
        try {
            byte[] cipherBytes = Base64.getDecoder().decode(cipherTextBase64);
            SdkBytes cipherSdkBytes = SdkBytes.fromByteArray(cipherBytes);

            var request = DecryptRequest.builder()
                    .ciphertextBlob(cipherSdkBytes)
                    .build();

            SdkBytes decryptedBytes = kmsClient.decrypt(request).plaintext();
            return new String(decryptedBytes.asByteArray()).trim();
        } catch (KmsException e) {
            throw new IllegalStateException("KMS decrypt failed", e);
        }
    }
}
