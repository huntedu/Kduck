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
  createdAt: '2025-09-16T10:00:00Z',
};
