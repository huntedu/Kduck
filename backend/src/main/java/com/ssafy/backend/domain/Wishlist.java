package com.ssafy.backend.domain;

import jakarta.persistence.*;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(
    name = "wishes",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_wish_user_card", columnNames = {"user_id", "card_id"})
    },
    indexes = {
        @Index(name = "idx_wish_user", columnList = "user_id"),
        @Index(name = "idx_wish_card", columnList = "card_id")
    }
)
public class Wishlist {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 사용자 → 위시들 (N:1)
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id",
            nullable = false,
            foreignKey = @ForeignKey(name = "fk_wish_user"))
    private User user;

    // 카드 → 위시들 (N:1)
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "card_id",
            nullable = false,
            foreignKey = @ForeignKey(name = "fk_wish_card"))
    private Card card;
    
}
