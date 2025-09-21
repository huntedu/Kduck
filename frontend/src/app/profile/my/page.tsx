// src/app/profile/my/page.tsx
'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth';
import { LoginRequired } from '@/components/molecules/LoginRequired';
import { ProfileTemplate } from '@/components/templates/ProfileTemplate';
import { getMe } from '@/api/user';
import { mockEntries } from '@/mocks/profile';



export default function ProfilePage() {
  const { user, initialized } = useAuthStore();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['me'],
    queryFn: getMe,
    enabled: initialized && !!user,
    refetchOnWindowFocus: false,
  });
 

  // 아직 초기화 안 됐으면 로딩
  if (!initialized) {
    return <div className="p-6">로딩...</div>;
  }

  // 로그인 안 된 경우
  if (!user) {
    return <LoginRequired />;
  }

  if (isLoading) return <div className="p-6">로딩...</div>;
  if (isError || !data) return <div className="p-6">프로필 정보를 불러오지 못했습니다.</div>;

  return <ProfileTemplate user={data} entries={mockEntries} />;
}