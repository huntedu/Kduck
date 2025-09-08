package com.ssafy.ssafy_blockchain;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

public class TokenIssuance {

    public static void main(String[] args) {
        String hostUrl = "https://sto.ssafy.io";
        String contractAddress = "0x285df627a70447C0e99765AdcB90609ea333e7f9";
        String apiUrl = hostUrl + "/v1/tokens/" + contractAddress;
        String generatedSignature = "0xYour_Signature_Generated_From_JS_Goes_Here";

        // curl 명령어에 있는 JSON 본문 데이터
        String jsonBody = "{"
                + "\"requestor\": \"0xef447338b2b7E7100A4a469F6EbE5aA259489dad\","
                + "\"to\": \"0xef447338b2b7E7100A4a469F6EbE5aA259489dad\","
                + "\"value\": 2,"
                + "\"data\": \"test mint\","
                + "\"signature\": \"54f38aed272722e735c62639587d927c08a732a597e9ff651965d5985e0daca4\"" // 실제 서명 값 필요
                + "}";

        HttpClient client = HttpClient.newHttpClient();
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(apiUrl))
                .header("Content-Type", "application/json")
                .header("accept", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(jsonBody)) // POST 메서드와 JSON 본문 지정
                .build();

        try {
            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            
            System.out.println("Status Code: " + response.statusCode());
            System.out.println("Response Body: " + response.body());

        } catch (IOException | InterruptedException e) {
            e.printStackTrace();
        }
    }
}