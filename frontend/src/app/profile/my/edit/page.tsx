// src/app/profile/my/edit/page.tsx
'use client';

import { useQuery } from '@tanstack/react-query';
import { getMe } from '@/api/user';
import type { Me } from '@/api/user/types';
import { ProfileEditInitial } from '@/components/templates/ProfileEditTemplate';
import ProfileEditTemplate from '@/components/templates/ProfileEditTemplate';

function adapt(me: Me): ProfileEditInitial {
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
    queryFn: getMe,
    refetchOnWindowFocus: false,
  });

  if (isLoading) return <div className="p-6">로딩중…</div>;
  if (error || !data || !Number.isFinite(data.userId)) {
    return <div className="p-6 text-red-500">사용자 정보를 불러오지 못했습니다.</div>;
  }

  return <ProfileEditTemplate initial={adapt(data)} />;
}
