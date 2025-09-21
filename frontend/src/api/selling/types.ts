// src/api/selling/types.ts
export type CreateListingRequest = {
    sellerId: number;
    nftId: number;
    price: number;
    expiresAt: string;  // Timestamp (ISO 문자열)
  };
    
// 판매 목록 아이템 (명세: id, price, status, created_at, expires_at, seller_id, nft_id)
export type ListingItem = {
  id: number;
  price: number;
  status: string;
  created_at: string;
  expires_at: string;
  seller_id: number;
  nft_id: number;
};

// 판매 목록 조회 응답
export type ListingsResponse = ListingItem[];

// NFT별 고정가 활성 판매 내역 조회 응답
export type NftListingsResponse = ListingItem[];

// Card별 고정가 활성 판매 내역 조회 응답
export type CardListingsResponse = ListingItem[];

// 구매 요청
export type BuyListingRequest = {
  buyerId: number;
};

// 판매 등록 응답
export type CreateListingResponse = {
  id: number;
  price: number;
  status: string;
  created_at: string;
  expires_at: string;
  seller_id: number;
  nft_id: number;
};


// 판매 취소 요청 바디
export type CancelListingRequest = {
  sellerId: number;
};
