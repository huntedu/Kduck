// src/types/nftMarket.ts
export type UUID = string;

// 카드 목록 UI용 타입
export type MarketCard = {
  id: string;
  title: string;
  description: string | null;
  authorName: string | null; // 엔터사
  imgUrl: string | null;
  createdAt: string;         // ISO
};

/** @deprecated MarketCard로 대체. 점진 이전용 호환 타입 */
export type MarketNFT = MarketCard;