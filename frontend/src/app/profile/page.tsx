// src/app/profile/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useAuth, useAuthStore, useIsAuthenticated } from '@/store/auth';
import { LoginRequired } from '@/components/molecules/LoginRequired';
import { ProfileTemplate } from '@/components/templates/ProfileTemplate';
import { getUserSummary } from '@/api/user';
import type { User } from '@/api/user/types';
import type { UserProfile } from '@/api/profile/types';
import { toUserProfile } from '@/lib/adapters/userProfile';
import { mockProfile, mockEntries } from '@/mocks/profile';

// 로컬 모드용 목업 유저 데이터
const mockUser: User = {
  userId: 12345,
  name: "크덕",
  email: "duck@example.com",
  profileImageUrl: "\brand\kduck-soboro-v1.svg", // 기본 이미지 사용
  role: "USER",
  provider: "google",
  walletAddress: "0x1234...abcd",
  joinedAt: "2025-09-16T10:00:00Z",
};

export default function ProfilePage() {
  // 로컬 모드: 항상 로그인된 상태로 설정
  const { initialized, user } = useAuth();
  const isAuthed = useIsAuthenticated();
  const [canAccess, setCanAccess] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  // 상태관리 정보로 프로필 표시 여부만 결정
  useEffect(() => {
    if (!initialized) return;

    async function checkAccess() {
      try {
        setLoading(true);
        
        // 로그인 상태 확인
        if (!isAuthed || !user) {
          setCanAccess(false);
          return;
        }

        // getUserSummary로 사용자 권한 확인 (페이지 접근 관리)
        const summary = await getUserSummary(user.userId);
        console.log('User summary for access check:', summary);
        
        // summary 정보가 있으면 접근 허용
        setCanAccess(true);
      } catch (error) {
        console.error('Access check failed:', error);
        setCanAccess(false);
      } finally {
        setLoading(false);
      }
    }

    checkAccess();
  }, [initialized, isAuthed, user]);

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
  if (!initialized || loading) {
    return <div className="p-6">로딩...</div>;
  }
  // 접근 거부
  if (!isAuthed || canAccess === false) {
    return <LoginRequired />;
  }
  const profileData = toUserProfile(mockUser); // 목업 유저 데이터 사용
  
  return <ProfileTemplate user={profileData} entries={mockEntries} />;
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
