package com.ssafy.backend.domain;

import jakarta.persistence.*;
import lombok.*;

@Getter
@Builder
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "cards")
public class Card extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name="title", nullable=false, columnDefinition = "text")
    private String title;

    @Column(name="description", columnDefinition = "text")
    private String description;

    @Column(name="author_name", columnDefinition = "text")
    private String authorName;

    @Column(name="quantity", nullable=false)
    private Integer quantity;

    @Column(name="current_quantity")
    private Integer currentQuantity;

    @Column(name = "img_cid", length = 100)
    private String imgCid;

    @Column(name = "video_cid", length = 100)
    private String videoCid;

    @Column(name = "img_filename", columnDefinition = "text")
    private String imgFilename;

    @Column(name = "video_filename", columnDefinition = "text")
    private String videoFilename;
    // @Column(name="cover_image_bucket", length = 63)
    // private String coverImageBucket;

    // @Column(name="cover_image_key", columnDefinition = "text")
    // private String coverImageKey;

    // @Column(name="video_bucket", length = 63)
    // private String videoBucket;

    // @Column(name="video_key", columnDefinition = "text")
    // private String videoKey;

    // @Column(name="video_sha256", length = 64)
    // private String videoSha256;

    @Column(name="author_id", nullable=false)
    private Integer authorId;

    @Column(name = "idol_id")
    private Integer idolId;

    @ManyToOne(fetch = FetchType.LAZY, optional = true)
    @JoinColumn(name="pack_id", nullable = true)
    private Pack pack;
}