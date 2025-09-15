// src/api/auth/types.ts

export interface AuthUser {
  userId: string;
  name: string;
  email: string;
  profileImageUrl: string;
  role: string;
  provider: string;
  walletAddress: string;
  joinedAt: string; // TimeStamp
}
