package com.ssafy.backend.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import com.ssafy.backend.enums.ListingStatus;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(
    name = "listings",
    indexes = {
        @Index(name = "idx_listings_status", columnList = "status"),
        @Index(name = "idx_listings_expires_at", columnList = "expires_at"),
        @Index(name = "idx_listings_seller_id", columnList = "seller_id"),
        @Index(name = "idx_listings_nft_id", columnList = "nft_id")
    }
)
public class Listings {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;                  // 리스팅 ID

    @Column(nullable = false)
    private Long price;               // 단가(정수, 예: KRW/토큰 최소단위)

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private ListingStatus status;     // 상태: ACTIVE, SOLD, CANCELED, EXPIRED

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;  // 생성 시각

    @Column(name = "expires_at", nullable = false)
    private LocalDateTime expiresAt;  // 만료 시각

    // 판매자
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "seller_id", nullable = false)
    private User seller;

    // 판매 대상 NFT
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "nft_id", nullable = false)
    private NFT nft;

    /* ===== 편의 메서드 ===== */

    /** 현재 판매 가능 상태인지 */
    public boolean isActive() {
        return this.status == ListingStatus.ACTIVE && !isExpiredAt(System.currentTimeMillis());
    }

    /** 특정 시각 기준 만료 여부 */
    public boolean isExpiredAt(long epochMilli) {
        return expiresAt != null && expiresAt.isBefore(
            LocalDateTime.ofEpochSecond(epochMilli / 1000, 0, java.time.ZoneOffset.UTC)
        );
    }

    /** 만료 처리 */
    public void expire() {
        this.status = ListingStatus.EXPIRED;
    }

    /** 취소 처리 */
    public void cancel() {
        this.status = ListingStatus.CANCELED;
    }

    /** 판매 완료 처리 */
    public void sold() {
        this.status = ListingStatus.SOLD;
    }
}

