// src/app/profile/my/page.tsx
'use client';

import { getMe } from '@/api/user';
import { getUserRecentTransactions } from '@/api/user/index'; // 새로 만든 API 함수
import type { UserRecentTransactionItem } from '@/api/user/types';
import { nft } from '@/api/user/types';
import { getUserWishlist } from '@/api/wishlist/index';
import { ProfileTemplate } from '@/components/templates/ProfileTemplate';
import SellingDialog from '@/components/molecules/SellingDialog';
import { useQuery } from '@tanstack/react-query';

export default function ProfilePage() {
  const { data: me, isLoading, error } = useQuery({
    queryKey: ['me'],
    queryFn: getMe,
    refetchOnWindowFocus: false,
  });

  const { data: wishlistRes } = useQuery({
    queryKey: ['wishlist', me?.userId],
    queryFn: () => getUserWishlist(me!.userId),
    enabled: !!me?.userId,
  });

const { data: txRes } = useQuery({
  queryKey: ['transactions', me?.userId],
  queryFn: () => getUserRecentTransactions(me!.userId),
  enabled: !!me?.userId,
});

  if (isLoading) return <div className="p-6">로딩...</div>;
  if (error || !me || !Number.isFinite(me.userId)) return <div className="p-6 text-red-500">내 정보를 불러오지 못했습니다.</div>;

  const wishlistNfts: nft[] =
    wishlistRes?.items?.map((it) => {
      const cid = Number(it.cardId);
      return {
        nftId: cid,             // 별도 nftId가 없다면 cardId로 채움
        cardId: cid,            // WishToggleButton은 이 값만 보면 됨
        title: it.cardTitle ?? '',
        artistName: it.artistName,         // 정확성 우선: 모르면 빈 문자열
        provider: it.provider,
        seiralNum: cid,         // 표시는 임시로 cardId (메타 붙이면 교체)
        nftImageUrl: it.imgUrl,
        nftVideoUrl: it.videoUrl,
        status: '',             // 상태 모르면 비움
        listingId: null,       // 위시리스트에는 listingId 없음
      };
    }) ?? [];
  const entries: UserRecentTransactionItem[] = txRes?.items ?? [];

  return (
    <>
      <ProfileTemplate
        user={me}
        entries={entries}
        isOwner={true}
        wishlistNfts={wishlistNfts}
      />
      <SellingDialog />
    </>
  );
}