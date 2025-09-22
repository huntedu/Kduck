// src/app/profile/my/page.tsx
'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth';
import { LoginRequired } from '@/components/molecules/LoginRequired';
import { ProfileTemplate } from '@/components/templates/ProfileTemplate';
import { getMe } from '@/api/user';
import { getUserRecentTransactions } from '@/api/user/index'; // 새로 만든 API 함수
import type { UserRecentTransactionItem } from '@/api/user/types';
import { getUserWishlist } from '@/api/wishlist/index';
import { adaptWishlist } from '@/lib/adaptWishlist';

export default function ProfilePage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['me'],
    queryFn: getMe,
    refetchOnWindowFocus: false,
  });

  const { data: wishlistRes } = useQuery({
    queryKey: ['wishlist', data?.userId],
    queryFn: () => getUserWishlist(data!.userId),
    enabled: !!data?.userId,
  });

const { data: txRes } = useQuery({
  queryKey: ['transactions', data?.userId],
  queryFn: () => getUserRecentTransactions(data!.userId),
  enabled: !!data?.userId,
});

  if (isLoading) return <div className="p-6">로딩...</div>;
  if (error || !data || !Number.isFinite(data.userId)) return <div className="p-6 text-red-500">내 정보를 불러오지 못했습니다.</div>;

  const wishlistNfts = wishlistRes ? adaptWishlist(wishlistRes) : [];
  const entries: UserRecentTransactionItem[] = txRes?.items ?? [];

  return <ProfileTemplate user={data} entries={entries} isOwner={true} wishlistNfts={wishlistNfts} />;
}