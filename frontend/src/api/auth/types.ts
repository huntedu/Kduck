// src/api/auth/types.ts

export interface AuthUser {
    userId: number;
    name: string;
    email: string;
    profileImageUrl: string;
    role: string;
    provider: 'google' | 'kakao';
    walletAddress: string;
    joinedAt: string;
  }
  