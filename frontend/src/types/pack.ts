export type PackStatus = 'UPCOMING' | 'PUBLIC' | 'SOLD_OUT' | 'ENDED';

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
  coverImageUrl: string;
  title: string;
  description: string;
  providerName: string;
  startsAt: string; // ISO timestamp
  price: string | number;
  currentQuantity: number;
  quantity: number;
  endsAt: string; // ISO timestamp
  purchaseLimit: number;
  onBuy: () => void;
  status: PackStatus;
}

export interface PackDetailPurchaseCardProps {
  price: string | number;
  saleEnds: string;
  endsAt: string; // ISO 날짜 문자열
  currentQuantity: number;
  quantity: number;
  purchaseLimit: number;
  onBuy: () => void;
  status: PackStatus;
}

export type PackDetailBuyButtonProps = {
  onBuy: () => void;
  currentQuantity: number;
  status: PackStatus;
};

export interface PackDetailMainInfoCardProps {
  title: string;
  description: string;
  providerName: string;
  saleDate: string;
}