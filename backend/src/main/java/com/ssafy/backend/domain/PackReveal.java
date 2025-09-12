package com.ssafy.backend.domain;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name="pack_reveals")
public class PackReveal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "buyer_id", nullable = false)
    private Long buyerId;

    @Column(name = "slots", nullable = false)
    private Integer slots;

    @Column(name = "vrf_request_id")
    private String vrfRequestId;

    @Column(name = "vrf_result")
    private String vrfResult;

    @Column(name = "reveal_tx_hash")
    private String revealTxHash;

    @Column(name = "opened_at", nullable = false)
    private LocalDateTime openedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pack_order_id", nullable = false)
    private PackOrder packOrder;

    @OneToMany(mappedBy = "packReveal", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PackRevealItem> items = new ArrayList<>();

}
