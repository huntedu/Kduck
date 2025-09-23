// src/api/listing/types.ts

// 1) 공통: 리스팅 상태
export type ListingStatus = 'ACTIVE' | 'SOLD' | 'CANCELED' | 'EXPIRED';

// 2) 판매등록 요청/응답 (BE 계약 준수: snake_case)
export interface CreateListingRequest {
  sellerId: number;
  nftId: number;
  price: number;        // 소보로 정수
  expiresAt: string;    // ISO timestamp (예: '2025-09-23T07:00:00Z')
}

export interface CreateListingResponse {
  id: number;
  price: number;
  status: ListingStatus;
  created_at: string;   // ISO
  expires_at: string;   // ISO
  seller_id: number;
  nft_id: number;
}

// 3) FE 표시용 요약(선택): camelCase로 받길 원할 때 사용
export interface ListingSummary {
  id: number;
  price: number;
  status: ListingStatus;
  createdAt: string;
  expiresAt: string;
  sellerId: number;
  nftId: number;
}


/* ===== 기존 타입 유지 ===== */
export interface PurchaseRequest {
  buyerId: number;
}

export interface Transaction {
  id: number;
  refType: string;
  quantity: number;
  status: string;
  completedAt: string;
  createdAt: string;
  buyerId: number;
  sellerId: number;
  nftId: number;
  listingId: number;
  offerId: number | null;
}

export interface Nft {
  id: number;
  userId: number;
}

export interface PurchaseResponse {
  transaction: Transaction;
  nft: Nft;
}

export interface CancelListingRequest {
  sellerId: number;
}