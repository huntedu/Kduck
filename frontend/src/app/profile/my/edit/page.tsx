// src/app/profile/my/edit/page.tsx
'use client';

import { getMe } from '@/api/user';
import type { Me } from '@/api/user/types';
import ProfileEditTemplate from '@/components/templates/ProfileEditForm';
import { useQuery } from '@tanstack/react-query';

type EditInitial = {
  userId: number;
  name: string;
  email: string;                 // 수정 가능
  profileImageUrl: string | null; // 미리보기용
  provider: string;              // 읽기 전용 카드에 필요
  walletAddress: string;         // 읽기 전용 카드에 필요
  createdAt: string;             // 읽기 전용 카드에 필요
};

function adapt(me: Me): EditInitial {
  return {
    userId: me.userId,
    name: me.name ?? '',
    email: me.email ?? '',
    profileImageUrl: me.profileImageUrl ?? null,
    provider: String(me.provider ?? ''),
    walletAddress: me.walletAddress ?? '',
    createdAt: me.createdAt ?? '',
  };
}

export default function ProfileEditPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['me'],
    queryFn: getMe,                  // /user/me 혹은 기존 /user/{id} 기반 구현
    refetchOnWindowFocus: false,
  });

  if (isLoading) return <div className="p-6">로딩중…</div>;
  if (error || !data || !Number.isFinite(data.userId)) return <div className="p-6 text-red-500">사용자 정보를 불러오지 못했습니다.</div>;

  return <ProfileEditTemplate initial={adapt(data)} />;
}
