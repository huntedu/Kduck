// src/api/dashboard/types.ts

export type OfferStatus = 'PENDING'|'ACCEPTED'|'REJECTED'|'CANCELED'|'EXPIRED';

export interface OfferListItem {
  offerId: number;
  cardTitle: string;
  imgUrl: string | null;
  serialNumber: number;
  userName: string;
  price: number;                // BigDecimal -> number로 파싱된다고 가정
  status: OfferStatus;          // ← 추가
  createdAt: string;            // ISO string
  expiredAt: string;            // ISO string
}