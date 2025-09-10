// src/types/pack.ts
export interface PackDetailApiResponse {
  pack: {
    packId: number;
    name: string;
    description: string;
    providerName: string;
    purchaseLimit: number;
    price: number;
    startsAt: string; // ISO timestamp
    endsAt: string;   // ISO timestamp
    remainingSlots: number;
    totalSlots: number;
    coverImageUrl: string;
  };
  composition: PackCompositionCard[];
  orders: {
    items: PackOrderItem[];
  };
}

export interface PackCompositionCard {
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
  purchasedAt: string; // ISO format
}

export interface PackDetailInfoSectionProps {
  thumbnailUrl: string;
  packName: string;
  description: string;
  company: string;
  saleDate: string;
  price: string | number;
  stock: number;
  stockMax: number;
  endsAt: string;
  purchaseLimit: number;
  onBuy: () => void;
}

export interface PackDetailPurchaseCardProps {
  price: string | number;
  saleEnds: string;
  saleEndsAt: string;
  stock: number;
  stockMax: number;
  purchaseLimit: number;
  onBuy: () => void;
}

export type PackDetailBuyButtonProps = {
  onBuy: () => void;
  stock: number;
  saleEndsAt: string; // ISO 날짜 문자열
};