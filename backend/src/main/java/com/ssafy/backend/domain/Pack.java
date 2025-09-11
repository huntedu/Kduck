package com.ssafy.backend.domain;

import jakarta.persistence.*;
import lombok.*;

import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.List;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "packs")
public class Pack extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name="name")
    private String name;

    @Column(name="price", nullable=false, precision = 38, scale = 18)
    private Integer price;

    @Column(name="slots", nullable=false)
    private Integer slots;

    @Column(name="description", columnDefinition = "text")
    private String description;

    @Column(name="cover_image_bucket", length = 63)
    private String coverImageBucket;

    @Column(name="cover_image_key", columnDefinition = "text")
    private String coverImageKey;

    @Column(name="starts_at")
    private Timestamp startsAt;

    @Column(name="ends_at")
    private Timestamp endsAt;

    @Column(name="per_wallet_limit")
    private Integer perWalletLimit;

    @Column(name="provider_id", nullable=false)
    private Integer providerId;

    @OneToMany(mappedBy = "pack", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<PackComposition> compositionItems = new ArrayList<>();
}