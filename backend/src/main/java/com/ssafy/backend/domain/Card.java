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

    @Column(name="price")
    private Integer price;

    @Column(name="quantity")
    private Integer quantity;

    @Column(name="current_quantity")
    private Integer currentQuantity;

    @Column(name="cover_image_url", columnDefinition = "text")
    private String coverImageUrl;

    @Column(name="author_id", nullable=false)
    private Integer authorId;
}