package com.ssafy.backend.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "nfts")
public class Nft {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;   // NFT ID (PK)

    @Column(name = "token_id", nullable = false, unique = true)
    private String tokenId;   // 온체인 토큰 ID (UUID/Hash 가능)

    @Column(name = "card_id", nullable = false)
    private Long cardId;      // 카드 ID (FK → cards)

    @Column(name = "user_id", nullable = false)
    private Integer ownerId;     // 소유자 ID (FK → users)

    @Column(name = "idol_id")
    private Long idolId;      // 아이돌 ID (FK → idols, nullable)

    @Column(name = "price")
    private Double price;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt; // 민팅 시각

    @Column(name = "txhash", unique = true, nullable = false, length = 66)
    private String txHash;
}
