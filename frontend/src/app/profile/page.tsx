// src/app/profile/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { LoginRequired } from '@/components/molecules/LoginRequired';
import { ProfileTemplate } from '@/components/templates/ProfileTemplate';
import type { User } from '@/api/user/types';
import { toUserProfile } from '@/lib/adapters/userProfile';
import { mockEntries } from '@/mocks/profile';

// 로컬 모드용 목업 유저 데이터
const mockUser: User = {
  userId: 12345,
  name: "크덕",
  email: "duck@example.com",
  profileImageUrl: "/brand/kduck-soboro-v1.svg", // 기본 이미지 사용
  role: "USER",
  provider: "google",
  walletAddress: "0x1234...abcd",
  joinedAt: "2025-09-16T10:00:00Z",
};

export default function ProfilePage() {
  const { user, initialized } = useAuthStore();

  // 아직 초기화 안 됐으면 로딩
  if (!initialized) {
    return <div className="p-6">로딩...</div>;
  }

  // 로그인 안 된 경우
  if (!user) {
    return <LoginRequired />;
  }

  // 실제 프로필 데이터 (로컬 모드면 mockUser 사용)
  const profileData = toUserProfile(user ?? mockUser);

  return <ProfileTemplate user={profileData} entries={mockEntries} />;
}