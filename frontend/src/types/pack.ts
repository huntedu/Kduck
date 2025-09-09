// src/types/pack.ts
export interface PackDetailApiResponse {
  pack: {
    packId: number;
    name: string;
    providerName: string;
    price: number;
    startsAt: string; // ISO timestamp
    endsAt: string;   // ISO timestamp
    remainingSlots: number;
    totalSlots: number;
    coverImageUrl: string;
  };
  composition: {
    cardId: number;
    cardTitle: string;
    artistName: string;
    cardCoverImageUrl: string;
    quantity: number;
    currentQuantity: number;
  }[];
  orders: {
    items: {
      orderId: number;
      buyerId: number;
      buyerName: string;
      buyerProfileImageUrl: string;
      nftSerialNumber: string;
      purchasedAt: string; // ISO timestamp
    }[];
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