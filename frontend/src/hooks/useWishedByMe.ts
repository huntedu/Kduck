// src/hooks/useWishedByMe.ts
'use client';

import { getWishlistCountByCard } from '@/api/wishlist';
import type { WishlistCountResponse } from '@/api/wishlist/types';
import { useQuery } from '@tanstack/react-query';

/**
 * 카드 단건에 대해 서버에서 wishedByMe를 확인하는 훅.
 * - 내부적으로 ['wishlistCount', cardId] 키를 사용 (이미 정의된 API 응답 타입 재사용)
 */
export function useWishedByMe(cardId?: number) {
  const enabled = Number.isFinite(cardId);
  const { data, isLoading, isFetching, error } = useQuery({
    queryKey: ['wishlistCount', cardId],
    queryFn: async () => {
      if (!enabled) throw new Error('Invalid cardId');
      const res: WishlistCountResponse = await getWishlistCountByCard(cardId!);
      return res;
    },
    enabled,
    staleTime: 60_000, // 1분 정도는 재조회 억제
  });

  return {
    wishedByMe: Boolean(data?.wishedByMe),
    isLoading: isLoading || isFetching,
    error,
  };
}
