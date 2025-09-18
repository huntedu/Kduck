// src/types/nftMarket.ts
export type MarketCard = {
  id: string;
  title: string;
  description: string | null;
  authorName: string | null;
  authorId: number | null;
  imgUrl: string | null;
  videoUrl: string | null;
  packName: string | null;
  idolName: string | null;
  sellCount: number;
  revealCount: number;
  createdAt: string; // ISO
};

/** @deprecated 점진 이전용 */
export type MarketNFT = MarketCard;