package com.ssafy.backend.domain;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import lombok.*;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name="pack_reveal_items")
public class PackRevealItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "assigned_at", nullable = false)
    private LocalDateTime assignedAt;

    @Column(name = "tx_hash")
    private String txHash;

    @Column(name = "nft_id")
    private Long nftId; 

    @Column(name = "card_id", nullable = false)   
    private Long cardId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pack_reveal_id", nullable = false)
    private PackReveal packReveal;    

}
