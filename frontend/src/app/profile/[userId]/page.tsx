// src/app/profile/[userId]/page.tsx
'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ProfileTemplate } from '@/components/templates/ProfileTemplate';
import { getUser } from '@/api/user'; // /api/user/{userId}
import type { User } from '@/api/user/types';

export default function UserProfilePage() {
  const params = useParams<{ userId: string }>();
  const userId = Number(params.userId);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['userDetail', userId],
    queryFn: () => getUser(userId),
    enabled: Number.isFinite(userId),
    refetchOnWindowFocus: false,
  });

  if (!Number.isFinite(userId)) return <div className="p-6">잘못된 접근입니다.</div>;
  if (isLoading) return <div className="p-6">로딩...</div>;
  if (isError || !data) return <div className="p-6">프로필을 불러오지 못했습니다.</div>;

  const Data: User = data as User;

  // 필요시: 타인 프로필에서 편집 버튼/내 데이터만 보이는 요소 숨기기
  return <ProfileTemplate user={Data} entries={[]} />;
}
