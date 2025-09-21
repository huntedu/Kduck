// src/api/user/types.ts

// /api/auth/me
export interface Me {
  userId: number;
  name: string;
  email: string;
  profileImageUrl: string | null;
  role: string;
  provider: 'google' | 'kakao' | 'GOOGLE' | 'KAKAO' | string;
  walletAddress: string;
  walletBalance: number;
  nft_count: number;
  createdAt: string;
  nfts?: nft[];
}

// /api/user/{userId}
export interface User {
  userId: number;
  name: string;
  email: string;
  profileImageUrl: string | null;
  role: string;
  provider: 'google' | 'kakao' | 'GOOGLE' | 'KAKAO' | string;
  walletAddress: string;
  walletBalance: number;
  nft_count: number;
  createdAt: string;
  nfts?: nft[];
}

export type nft = {
  nftid: number;
  title: string;
  artistName: string;
  provider: string;
  tokenId: string;
  nftImageUrl: string;
}

// /api/user/{userId}/summary (모달용)
export type UserSummary = {
  userId: number;
  name: string;
  email: string;
  profileImageUrl: string | null;
  walletBalance: number;
};


// /api/user (전체 유저 조회)
export type UserListResponse = User[];

// /api/user/transaction/{userId}
export type RecentTransaction = {
  transactionId: string;
  cardCoverImageUrl: string; // URL
  cardName: string;
  nftSerialNumber: string;
  tradeRole: string;
  price: number;
  settledAt: string;         // TimeStamp
};

// /api/user/{userId}/profile-image 프로필 이미지 수정 요청(명세 기준)
export interface UpdateProfileImageRequest {
  file: File;
}

// 프로필 이미지 수정 응답(명세 기준)
export type UserAfterProfileImage = {
  id: number;
  name: string;
  email: string;
  profileImageUrl: string;
  role: string;
  provider: string;
  walletAddress: string;
};

// 유저 생성/수정
export type CreateUserRequest = { name: string; email: string };
export type UpdateUserRequest = {
  meta: { name: string; email: string | null };
  file?: File; // 명세: file 포함 가능
};

// /api/user/providers (엔터사 정보 조회)
export interface Provider {
  providerId: number;
  name: string;
  profileImageUrl: string;
  createdAt: string; // ISO TimeStamp
}
export type ProviderListResponse = {
  providers: Provider[];
};