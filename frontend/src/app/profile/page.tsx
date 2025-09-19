// src/app/profile/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { LoginRequired } from '@/components/molecules/LoginRequired';
import { ProfileTemplate } from '@/components/templates/ProfileTemplate';
// import { getMe } from '@/api/user'; // 실제 연동시에는 주석 해제
import type { User } from '@/api/user/types';
import type { UserProfile } from '@/api/profile/types';
import { toUserProfile } from '@/lib/adapters/userProfile';
import { mockProfile, mockEntries } from '@/mocks/profile';

// 로컬 모드용 목업 유저 데이터
const mockUser: User = {
  userId: 12345,
  name: "크덕",
  email: "duck@example.com",
  profileImageUrl: "/placeholder.png", // 기본 이미지 사용
  role: "USER",
  provider: "google",
  walletAddress: "0x1234...abcd",
  joinedAt: "2025-09-16T10:00:00Z",
};

export default function ProfilePage() {
  // 로컬 모드: 항상 로그인된 상태로 설정
  const [isLocalMode] = useState(true); // 로컬 모드 플래그
  const userStore = useAuthStore((s) => s.user);
  const authLoading = useAuthStore((s) => s.loading);
  const initialized = useAuthStore(s => s.initialized);
  const hydrate = useAuthStore((s) => s.hydrate);
  const logout = useAuthStore((s) => s.logout);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  useEffect(() => {
    if (isLocalMode) {
      console.log('[LOCAL MODE] 목업 프로필 데이터 로드');
      setProfile(mockProfile);
      setProfileLoading(false);
      return;
    }
  }, [isLocalMode]);
  //   if (initialized) return;
  //   console.log('[AUTH] hydrate start');
  //   hydrate().catch((e) => {
  //     console.warn('[AUTH] hydrate failed', e);
  //     logout?.();
  //   });
  // }, [initialized, hydrate, logout]);
  
  // 유저 프로필 로드
  // useEffect(() => {
    // let cancelled = false;
    // if (!userStore) {
    //   console.log("NO USER → 프로필 초기화");
    //   setProfile(null);
    //   setProfileLoading(false);
    //   return;
    // }

    // async function loadProfile() {
    //   console.log("PROFILE LOAD 시작");
    //   setProfileLoading(true);
    //     try {
    //       const me: User = await getMe();
    //       if (cancelled) return;
    //       console.log("PROFILE LOAD 성공", me);
    //       setProfile(toUserProfile(me)); // 부족 필드는 어댑터에서 목업 보강
    //     } catch (err) {
    //       if (cancelled) return;
    //       console.error("PROFILE LOAD 실패", err);
    //       setProfile(mockProfile);       // API 실패 시 전체 목업
    //     } finally {
    //       console.log("PROFILE LOAD 완료 → profileLoading false");
    //       if (!cancelled) setProfileLoading(false);
    //     }
    //   }
    //   loadProfile();
    //   return () => {
    //     cancelled = true;
    //   };
    // }, [userStore]);
  // 로컬 모드에서는 로딩 상태 스킵
  if (isLocalMode) {
    if (profileLoading || !profile) {
      return (
        <div className="mx-auto max-w-3xl p-6 flex items-center justify-center min-h-[300px]">
          <div>프로필 불러오는 중...</div>
        </div>
      );
    }
    return <ProfileTemplate user={profile} entries={mockEntries} />;
  }
  
  //   if (!initialized || authLoading) {
  //   return (
  //       <div className="mx-auto max-w-3xl p-6 flex items-center justify-center min-h-[300px]">
  //         <div>로딩...</div>
  //       </div>
  //     );
  //   }
  
  //   if (!userStore) return <LoginRequired />;            // 비로그인 확정

  //   if (profileLoading || !profile) {
  //     return (
  //       <div className="mx-auto max-w-3xl p-6 flex items-center justify-center min-h-[300px]">
  //         <div>프로필 불러오는 중...</div>
  //       </div>
  //     );
  //   }
  // return <ProfileTemplate user={profile} entries={mockEntries} />;
}
