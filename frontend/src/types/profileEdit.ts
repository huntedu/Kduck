export type ProviderKind = 'google' | 'kakao';

export interface ProfileEditModel {
  userId: number;
  name: string;
  email: string;
  profileImageUrl: string;
  role: string;
  provider: ProviderKind | string; // 서버가 다른 문자열을 줄 수도 있으니 string 허용
  walletAddress: string;
  createdAt: string; // ISO
}

