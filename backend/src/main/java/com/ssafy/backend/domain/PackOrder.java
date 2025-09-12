package com.ssafy.backend.domain;

import com.ssafy.backend.enums.PackOrderStatus;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name="pack_orders")
public class PackOrder {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "unit_price", precision = 38, scale = 18, nullable = false)
    private BigDecimal unitPrice;

    @Column(name = "quantity", nullable = false)
    private Integer quantity;

    @Column(name = "total_price", precision = 38, scale = 18, nullable = false)
    private BigDecimal totalPrice;

    @Column(name = "payment_token")
    private String paymentToken;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private PackOrderStatus status;

    @Column(name = "payment_tx_hash")
    private String paymentTxHash;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "paid_at")
    private LocalDateTime paidAt;

    @Column(name = "canceled_at")
    private LocalDateTime canceledAt;

    @Column(name = "refunded_at")
    private LocalDateTime refundedAt;

    // 다른 테이블(packs/buyers)과의 실제 연관을 만들지 않고 FK만 보유
    @Column(name = "pack_id", nullable = false)
    private Long packId;

    @Column(name = "buyer_id", nullable = false)
    private Long buyerId;

    // ===== 편의 메서드(원하면 삭제 가능) =====
    public boolean isPaid() {
        return this.status == PackOrderStatus.PAID;
    }    
}
