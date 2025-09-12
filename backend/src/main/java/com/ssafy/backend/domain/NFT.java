package com.ssafy.backend.domain;

import jakarta.persistence.*;
import lombok.*;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "nfts")
public class NFT {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "token_id", columnDefinition = "text")
    private String tokenId;

    @Column(name = "txhash", columnDefinition = "text")
    private String txhash;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "card_id", nullable = false)
    private Card card;

    @Column(name = "user_id", nullable = false)
    private Integer userId;

}
