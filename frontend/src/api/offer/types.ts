// src/api/offer/types.ts

export type OfferType = 'CARD' | 'NFT';
export type OfferStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELED' | 'EXPIRED';
export type OfferDuration = 24 | 48 | 72;

export interface OfferDTO {
  id: number;
  type: string; // 'CARD' | 'NFT' (서버 문자열)
  price: number | string; // BigDecimal 가능
  status: OfferStatus | string;
  createdAt?: string | null;
  updatedAt?: string | null;
  rejectedAt?: string | null;
  canceledAt?: string | null;
  expiredAt?: string | null;
  sellerId?: number | null;
  buyerId: number;
  nftId?: number | null;
  cardId?: number | null;
}

export interface Offer {
  id: number;
  type: OfferType;
  price: number;
  status: OfferStatus;
  createdAt: string | null;
  updatedAt: string | null;
  rejectedAt: string | null;
  canceledAt: string | null;
  expiredAt: string | null;
  sellerId: number | null;
  buyerId: number;
  nftId: number | null;
  cardId?: number | null;
}

export interface OfferCreateCommon {
  price: number;            // 정수(소보로)
  duration: OfferDuration;  // 시간
  // buyerId: number;          // FE의 로그인 사용자 id
}

export interface OfferCreateForCard extends OfferCreateCommon {
  cardId: number;
}

export interface OfferCreateForNft extends OfferCreateCommon {
  nftId: number;
}

export type OfferErrorCode =
  | 'DUPLICATE_OFFER'
  | 'UNAUTHORIZED'
  | 'NOT_FOUND'
  | 'VALIDATION'
  | 'UNKNOWN';

export interface OfferApiError extends Error {
  code: OfferErrorCode;
  status: number;
  details?: unknown;
}

export interface OfferTarget {
  nftId: number;
  cardId: number;
  serial: number;             // from serialNum
  ownerId: number;
  // 서버에 없음. UI에서 비표시 처리.
  ownerName?: string | null;
  ownerAvatarUrl?: string | null;

  selectable: boolean;        // 항상 true (nftId 제공됨)
  source: 'owners_api';
}