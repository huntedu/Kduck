// src/api/selling/types.ts

/** 공통: ISO8601 문자열 (e.g. "2025-09-23T03:51:52.788Z") */
export type ISODateTime = string;

/** 리스팅 상태 (서버가 문자열로 주므로 우선 string) */
export type ListingStatus = string;

/** 리스팅 단건 */
export type Listing = {
  id: number;
  price: number;
  status: ListingStatus;
  sellerId: number;
  nftId: number;
  createdAt: ISODateTime;
  expiresAt: ISODateTime;
};

/** 리스팅 생성 요청 */
export type CreateListingRequest = {
  sellerId: number;
  nftId: number;
  price: number;
  expiresAt: ISODateTime;
};

/** 리스팅 구매 요청 */
export type BuyListingRequest = {
  buyerId: number;
};

/** 리스팅 취소 요청 */
export type CancelListingRequest = {
  sellerId: number;
};