// src/api/card/types.ts

export interface Card {
  cardId: number;
  title: string;
  description: string;
  authorName: string;
  packName: string | null;
  idolName: string | null;
  authorId: number;
  imgUrl: string | null;
  videoUrl: string | null;
  createdAt: string; // ISO timestamp
}

export interface Transaction {
  transactionId: number;
  buyerId: number;
  userName: string;
  profileImageUrl: string;
  nftSerialNumber: string;
  price: number;
  createdAt: string; // ISO timestamp
}

export interface Listing {
  listingId: number;
  sellerId: number;
  userName: string;
  profileImageUrl: string;
  nftSerialNumber: string;
  startsAt: string;
  endsAt: string;
  price: number;
  createdAt: string; // ISO timestamp
}

export interface CardNftOwner {
  nftId: number;
  cardId: number;
  serialNum: number;
  ownerId: number;
  ownerName: string;
  ownerImageUrl: string;
}

// 카드 상세 응답 타입
export interface CardDetailResponse {
  card: Card;
  transactions: Transaction[];
  listings: Listing[];
}

export interface PublicCard extends Card {
  sellCount: number;
  revealCount: number;
}

export type PublicCardListResponse = PublicCard[];

// 카드 등록 시 요청 내 meta 타입
export interface CardMeta {
  title: string;
  description: string;
  authorName: string;
  authorId: number;
}

// 카드 등록 요청 타입
export interface CreateCardRequest {
  meta: CardMeta;
  cover: File;
  video: File;
}

// 카드 등록 응답 타입
export interface CreateCardResponse extends Card {}

// 카드에 속한 NFT 소유자 리스트 응답 타입
export type CardNftOwnerListResponse = CardNftOwner[];

// 위시 정보 포함 카드
export interface CardWithWish extends Card {
  wishCount: number;   // 위시 수
  wishedByMe: boolean; // 내가 눌렀는지 여부
}