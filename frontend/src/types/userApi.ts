// src/types/userApi.ts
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
  