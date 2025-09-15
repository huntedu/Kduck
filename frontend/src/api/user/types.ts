// src/api/user/types.ts

export type UserResponse = {
  id: number
  name: string
  email: string
  role?: string
  profileImageUrl?: string | null
  provider?: 'google' | 'kakao'
  walletAddress?: string | null
  joinedAt?: string
}

export interface User {
  userId: number;
  name: string;
  email: string;
  profileImageUrl: string;
  role: string;
  provider?: 'google' | 'kakao';
  walletAddress: string;
  joinedAt: string;
}

export type WalletSummary = {
  balance: number;
};

export type UserSummary = {
  userId: number;
  name: string;
  email: string;
  profileImageUrl: string | null;
  wallet: WalletSummary;
};

export interface Provider {
  providerId: number;
  name: string;
  profileImageUrl: string;
  createdAt: string; // ISO TimeStamp
}

export type ProviderListResponse = {
  providers: Provider[];
};

export type UserListResponse = User[];

export interface CreateUserRequest {
  name: string;
  email: string;
}

export interface UpdateUserRequest {
  userId: number;
  nickname?: string; // 명세에 nickname만 있음, name과 nickname이 혼용되는지 확인 필요
  email?: string;
  profileImageUrl?: string;
}

export interface UpdateProfileImageRequest {
  file: File;
}

// PATCH 응답 예시: 회원 정보 + 프로필 이미지
export interface UpdateProfileImageResponse {
  id: number;
  name: string;
  email: string;
  profileImageUrl: string;
  role: string;
  provider: string;
  walletAddress: string;
}
