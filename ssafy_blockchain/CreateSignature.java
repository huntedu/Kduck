import org.web3j.crypto.Credentials;
import org.web3j.crypto.Sign;
import org.web3j.utils.Numeric;
import io.github.cdimascio.dotenv.Dotenv;
import java.nio.charset.StandardCharsets;

public class CreateSignature {

    public static String signMessage(String privateKey, String message) {
        Credentials credentials = Credentials.create(privateKey);
        byte[] messageBytes = message.getBytes(StandardCharsets.UTF_8);
        
        Sign.SignatureData signatureData = Sign.signPrefixedMessage(messageBytes, credentials.getEcKeyPair());

        byte[] signatureBytes = new byte[65];
        System.arraycopy(signatureData.getR(), 0, signatureBytes, 0, 32);
        System.arraycopy(signatureData.getS(), 0, signatureBytes, 32, 32);
        System.arraycopy(signatureData.getV(), 0, signatureBytes, 64, 1);

        return Numeric.toHexString(signatureBytes);
    }

    public static void main(String[] args) {
        Dotenv dotenv = Dotenv.load();
        String privateKey = dotenv.get("PRIVATE_KEY");

        String requestor = "0xef447338b2b7E7100A4a469F6EbE5aA259489dad";
        String dataAsJsonString = String.format("""
            {
                "requestor":"%s",
                "to":"%s",
                "value":%d,
                "data":"%s"
            }
            """, requestor, to, value, data);

        // 생성된 JSON 문자열로 서명을 생성합니다.
        String signature = signMessage(privateKey, dataAsJsonString);

        System.out.println("Message to be signed:");
        System.out.println(dataAsJsonString);
        System.out.println("\nFinal Signature:");
        System.out.println(signature);
    }
}
