import type { PackOrderItem } from "@/api/pack/types";
export type PackStatus = 'UPCOMING' | 'PUBLIC' | 'SOLD_OUT' | 'ENDED';

export interface Pack {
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

export interface PackCompositionCard {
  cardId: number;
  cardTitle: string;
  artistName: string;
  cardCoverImageUrl: string;
  quantity: number;
  currentQuantity: number;
}

// export interface PackOrderItem {
//   orderId: number;
//   buyerId: number;
//   buyerName: string;
//   buyerProfileImageUrl: string;
//   nftSerialNumber: string;
//   purchasedAt: string; // ISO format
// }

export interface PackDetailInfoSectionProps {
  pack: Pack;
}

export interface PackDetailPurchaseCardProps {
  pack: Pack;
  saleEnds: string;
  saleTimeLabel: string;
}

export interface PackDetailBuyButtonProps {
  currentQuantity: number;
  status: string;
  pack: Pack;
}

export interface PackDetailMainInfoCardProps {
  title: string;
  description: string;
  providerName: string;
  saleDate: string;
}