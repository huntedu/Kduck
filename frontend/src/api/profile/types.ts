// src/profile/types.ts
export interface Nft {
  nftId: number;
  title: string;
  artist: string;
  provider: string;
  tokenId: string;
  cardImageUrl: string;
}

export interface UserProfile {
  userId: number; // 주신 명세가 String → string으로 지정
  name: string;
  email: string;
  profileImageUrl: string;
  role: string;
  provider: string;
  walletAddress: string;
  nftCount: number;
  joinedAt: string; // ISO Timestamp
  nfts: Nft[];
}
