package com.ssafy.ssafy_blockchain;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

public class TokenPost {
    public static void main(String[] args) {
        try {
            String url = "https://sto.ssafy.io/v1/tokens";

            String json = """
                {
                  "requestor": "0xef447338b2b7E7100A4a469F6EbE5aA259489dad",
                  "name": "Moment",
                  "symbol": "MMT",
                  "granularity": 1,
                  "controllers": [
                    "0xdD5D2883439073A74AE50aAc114a33Eb6E3df6F7"
                  ],
                  "partitions": []
                }
                """;

            HttpClient client = HttpClient.newHttpClient();

            HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("accept", "application/json")
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json))
                .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

            System.out.println("Status code: " + response.statusCode());
            System.out.println("Response: " + response.body());
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
