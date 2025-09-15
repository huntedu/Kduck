// src/api/card/types.ts

export interface Card {
  cardId: number;
  title: string;
  description: string;
  authorName: string;
  authorId: number;
  price: number;
  quantity: number;
  currentQuantity: number;
  coverImageUrl: string;
  createdAt: string; // ISO timestamp
}

export type CardListResponse = Card[];

// 카드 등록 시 요청 내 meta 타입
export interface CardMeta {
  title: string;
  description: string;
  authorName: string;
  authorId: number;
  price: number;
  quantity: number;
}

// 카드 등록 요청 타입
export interface CreateCardRequest {
  meta: CardMeta;
  cover: File;
  video: File;
}

// 카드 등록 응답 타입
export interface CardResponse extends Card {}
