package com.ssafy.backend.domain;

import jakarta.persistence.*;
import lombok.*;

@Getter
@Builder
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

    @Column(name="cover_image_bucket", length = 63)
    private String coverImageBucket;

    @Column(name="cover_image_key", columnDefinition = "text")
    private String coverImageKey;

    @Column(name="video_bucket", length = 63)
    private String videoBucket;

    @Column(name="video_key", columnDefinition = "text")
    private String videoKey;

    @Column(name="video_sha256", length = 64)
    private String videoSha256;

    @Column(name="author_id", nullable=false)
    private Integer authorId;
}