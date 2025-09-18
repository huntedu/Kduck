// src/mocks.profileEdit.ts
import type { ProfileEditModel } from '../types/profileEdit';

export const mockUserEdit: ProfileEditModel = {
  userId: 12345,
  name: '크덕',
  email: 'duck@example.com',
  profileImageUrl: '/placeholder.png',
  role: 'USER',
  provider: 'google',
  walletAddress: '0x1234...abcd',
  joinedAt: '2025-09-16T10:00:00Z',
  bio: 'K-POP NFT 수집가입니다. 에스파, 뉴진스, 세븐틴을 좋아해요!',
  socialLinks: {
    twitter: '@kduck_nft',
    instagram: 'kduck_collector',
  },
};
