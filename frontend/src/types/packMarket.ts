// src/types/packMarket.ts: 1차 마켓

export type PackStatus = 'UPCOMING' | 'PUBLIC' | 'SOLD_OUT' | 'ENDED';

export interface Pack {
  packId: number;
  title: string;
  providerName: string;
  userLimit: number; // 1인당 최대 구매 가능 수량
  orderLimit: number; // 1회 최대 구매 가능 수량
  price: number;
  startsAt: string;        // ISO timestamp string
  endsAt: string;          // ISO timestamp string
  currentQuantity: number;
  quantity: number;
  coverImageUrl: string;
  status: PackStatus;
}

export interface RevealSectionProps {
  packs: Pack[];
}

export interface PackGridProps {
  packs: Pack[];
}

export interface PackMarketFilterBarProps {
  packs: Pack[];
}