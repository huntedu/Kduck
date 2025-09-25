// src/api/listing/types.ts

export interface PurchaseRequest {
  buyerId: number;
}

export interface Transaction {
  id: number;
  refType: string;
  quantity: number;
  status: string;
  completedAt: string;
  createdAt: string;
  buyerId: number;
  sellerId: number;
  nftId: number;
  listingId: number;
  offerId: number | null;
}

export interface Nft {
  id: number;
  userId: number;
}

export interface PurchaseResponse {
  transaction: Transaction;
  nft: Nft;
}

// export interface CancelListingRequest {
//   sellerId: number;
// }

export interface ListingDetail {
  id: number;
  price: number;
  status: string;
  createdAt: string; // Timestamp, ISO string
  expiresAt: string; // Timestamp, ISO string
  sellerId: number;
  nftId: number;
}