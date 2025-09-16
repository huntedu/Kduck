// src/api/pack/types.ts

export type PackStatus = 'UPCOMING' | 'PUBLIC' | 'SOLD_OUT' | 'ENDED';

export interface Pack {
  packId: number;
  title: string;
  description: string;
  providerName: string;
  purchaseLimit: number;
  price: number;
  startsAt: string; // ISO timestamp
  endsAt: string;
  currentQuantity: number;
  quantity: number;
  coverImageUrl: string;
  status: PackStatus;
}

export interface PackSummaryResponse {
  packs: Pack[];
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
  nftSerialNumber: string;
  purchasedAt: string;
}

export interface PackDetailResponse {
  pack: Pack;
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
  startsAt: string | null;
  endsAt: string | null;
  perWalletLimit: number;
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
  description: string;
  coverImageUrl: string;
  startsAt: string;
  endsAt: string;
  perWalletLimit: number;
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
