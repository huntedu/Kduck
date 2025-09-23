// src/api/user/types.ts
import type { ListingSummary } from '@/api/listing/types';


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
  nftId: number;
  cardId: number;
  title: string;
  artistName: string;
  provider: string;
  serialNum: number;
  nftImageUrl: string;
  status: string;
  listing?: ListingSummary;   // ← 추가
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

export type UserRecentTransactionItem = {
  transactionId: number;
  cardCoverImageUrl: string;
  cardName: string;
  nftSerialNumber: string;
  tradeRole: string;            // 예: 'BUYER' | 'SELLER' (백엔드 값 그대로 사용)
  price: number;                // 결제 통화/단위는 서버 기준
  settledAt: string;            // ISO string (예: 2025-09-22T02:16:53.081Z)
};

export type UserRecentTransactionsResponse = {
  items: UserRecentTransactionItem[];
};