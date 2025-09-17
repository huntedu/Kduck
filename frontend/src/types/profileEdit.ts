export type ProviderKind = 'google' | 'kakao';

export interface ProfileEditModel {
  userId: number;
  name: string;
  email: string;
  profileImageUrl: string;
  role: string;
  provider: ProviderKind | string; // 서버가 다른 문자열을 줄 수도 있으니 string 허용
  walletAddress: string;
  joinedAt: string; // ISO
  bio: string;
  socialLinks: {
    twitter: string;
    instagram: string;
  };
}

export type ProfileEditForm = Pick<
  ProfileEditModel,
  'name' | 'email' | 'bio'
> & {
  twitter: string;
  instagram: string;
};
