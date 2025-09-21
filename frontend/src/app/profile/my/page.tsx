// src/app/profile/my/page.tsx
'use client';

import { getMe } from '@/api/user';
import { getUserWishlist } from '@/api/wishlist/index';
import { ProfileTemplate } from '@/components/templates/ProfileTemplate';
import { adaptWishlist } from '@/lib/adaptWishlist';
import { mockEntries } from '@/mocks/profile';
import { useQuery } from '@tanstack/react-query';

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

  if (isLoading) return <div className="p-6">로딩...</div>;
  if (error || !data || !Number.isFinite(data.userId)) return <div className="p-6 text-red-500">내 정보를 불러오지 못했습니다.</div>;

  const wishlistNfts = wishlistRes ? adaptWishlist(wishlistRes) : [];

  return <ProfileTemplate user={data} entries={mockEntries} isOwner={true} wishlistNfts={wishlistNfts} />;
}