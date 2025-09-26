// src/app/profile/[userId]/page.tsx
'use client';

import { getMe, getUser, getUserRecentTransactions } from '@/api/user';
import type { User, UserRecentTransactionItem } from '@/api/user/types';
import { nft } from '@/api/user/types';
import { getUserWishlist } from '@/api/wishlist/index';
import { ProfileTemplate } from '@/components/templates/ProfileTemplate';
import CardPurchaseDialog from '@/components/organisms/CardPurchaseDialog';
import { useQuery } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function UserProfilePage() {
  const router = useRouter();
  const params = useParams<{ userId: string }>();
  const userId = Number(params.userId);

  const { data: me } = useQuery({ queryKey: ['me'], queryFn: getMe });
  const { data: profileUser, isLoading, isError } = useQuery<User>({
    queryKey: ['userDetail', userId],
    queryFn: () => getUser(userId),
    enabled: Number.isFinite(userId),
  });

  const { data: wishlistRes } = useQuery({
    queryKey: ['wishlist', userId],
    queryFn: () => getUserWishlist(userId),
    enabled: Number.isFinite(userId),
  });

  const { data: txRes } = useQuery({
    queryKey: ['transactions', userId],
    queryFn: () => getUserRecentTransactions(userId),
    enabled: Number.isFinite(userId),
  });

  // 내가 오너면 /profile/my 로 리다이렉션
  useEffect(() => {
    if (me && Number.isFinite(userId) && me.userId === userId) {
      router.replace('/profile/my');
    }
  }, [me, userId, router]);


  if (!Number.isFinite(userId)) return <div className="p-6">잘못된 접근입니다.</div>;
  if (me && me.userId === userId) return null; // 리다이렉트 중
  if (isLoading) return <div className="p-6">로딩...</div>;
  if (isError || !profileUser) return <div className="p-6">프로필을 불러오지 못했습니다.</div>;

  const wishlistNfts: nft[] =
    wishlistRes?.items?.map((it) => {
      const cid = Number(it.cardId);
      return {
        nftId: cid,
        cardId: cid,
        title: it.cardTitle ?? '',
        artistName: it.artistName,
        provider: it.provider,
        seiralNum: cid,
        nftImageUrl: it.imgUrl ?? '/placeholder.png',
        nftVideoUrl: it.videoUrl,
        status: '',
        listingId: null,
      };
    }) ?? [];
  
  const entries: UserRecentTransactionItem[] = txRes?.items ?? [];

  return (
    <>
      <CardPurchaseDialog />
      <ProfileTemplate
        user={profileUser}
        entries={entries}
        isOwner={false}
        wishlistNfts={wishlistNfts}
      />
    </>
  );}
