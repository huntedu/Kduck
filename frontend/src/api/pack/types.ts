// src/api/pack/types.ts

export type PackStatus = 'UPCOMING' | 'PUBLIC' | 'SOLD_OUT' | 'ENDED';

export interface Pack {
  packId: number;
  title: string;
  providerName: string;
  userLimit: number;       // 1인당 최대 구매 가능 수량
  orderLimit: number;      // 1회 최대 구매 가능 수량
  price: number;
  startsAt: string;        // ISO timestamp string
  endsAt: string;          // ISO timestamp string
  currentQuantity: number;
  quantity: number;
  coverImageUrl: string;
  status: PackStatus;
}

export interface PackListResponse {
  packs: Pack[];
}

export interface PackDetail {
  packId: number;
  title: string;
  description: string;
  providerName: string;
  userLimit: number;
  orderLimit: number;
  price: number;
  startsAt: string;
  endsAt: string;
  currentQuantity: number;
  quantity: number;
  coverImageUrl: string;
  status: PackStatus;
}

export interface PackComposition {
  cardId: number;
  cardTitle: string;
  artistName: string;
  cardCoverImageUrl: string;
  quantity: number;
  currentQuantity: number;
}

export interface PackOrderItem {
  orderId: number;
  buyerId: number;
  buyerName: string;
  buyerProfileImageUrl: string;
  nftSerialNumber: string[];
  purchasedAt: string;
}

export interface PackDetailResponse {
  pack: PackDetail;
  composition: PackComposition[];
  orders: {
    items: PackOrderItem[];
  };
}

// 팩 생성 요청 메타 정보 타입
export interface CreatePackMeta {
  price: number;
  title: string;
  description: string;
  quantity: number;
  startsAt: string | null;
  endsAt: string | null;
  perWalletLimit: number;
  perPackLimit: number;
  providerId: number;
  composition: Array<{cardId: number}>; // 카드 ID 배열
}

export interface CreatePackRequest {
  meta: CreatePackMeta;
  cover: File;
}

// 팩 생성 응답 타입
export interface CreatePackResponse {
  packId: number;
  title: string;
  price: number;
  slots: number;
  currentQuantity: number;
  quantity: number;
  description: string;
  coverImageUrl: string;
  // status: PackStatus;
  startsAt: string;
  endsAt: string;
  perWalletLimit: number;
  perPackLimit: number;
  providerId: number;
  createdAt: string;
  composition: Array<{
    packCompositionId: number;
    cardId: number;
    quantity: number;
    currentQuantity: number;
    probability: number;
  }>;
}

// 팩 구매
export interface PackOpenItem {
  cardId: number;
  nftId: number;
  serialNum: number;
  cardName: string;
  imageUrl: string | null;
  videoUrl: string | null;
}

export interface PackOpenResponse {
  packId: number;
  quantity: number;
  unitPrice: string;   // BigDecimal -> string
  totalPrice: string;  // BigDecimal -> string
  openedAt?: string | null;
  items: PackOpenItem[];
}

// 잔여 한도 조회 응답 타입
export interface PackCountInfo {
  packId: number;              
  userId: number;              
  perWalletLimit: number;      
  purchasedCount: number;      
  remainingCount: number;       // = max(perWalletLimit - purchasedCount, 0)
}    