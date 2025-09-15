package com.ssafy.backend.domain;

import jakarta.persistence.*;
import lombok.*;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "pack_composition")
public class PackComposition {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name="quantity", nullable=false)
    private Integer quantity;

    @Column(name="current_quantiity")
    private Integer currentQuantity;

    @Column(name="probability")
    private Double probability;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name="card_id", nullable=false)
    private Card card;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name="pack_id", nullable=false)
    private Pack pack;
}