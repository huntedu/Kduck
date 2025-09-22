// src/components/atoms/WishToggleButton.tsx
'use client';

import { addWishlist, getWishlistCountByCard, removeWishlist } from '@/api/wishlist/index';
import type { WishlistCountResponse, WishlistMutateRequest } from '@/api/wishlist/types';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Heart, Loader2 } from 'lucide-react';
import { useMemo } from 'react';

type Props = {
  cardId: number;
  userId?: number;
  onAuthRequired?: () => void;
  onChange?: (nextWished: boolean) => void;
  variant?: 'icon-overlay' | 'inline';
  className?: string;
  size?: 'sm' | 'md' | 'lg';
};

export function WishToggleButton({
  cardId,
  userId,
  onAuthRequired,
  onChange,
  variant = 'icon-overlay',
  className,
  size = 'sm',
}: Props) {
  const qc = useQueryClient();
  const cachedMe = qc.getQueryData<{ userId?: number }>(['me']);
  const currentUserId = useMemo(() => userId ?? cachedMe?.userId, [userId, cachedMe?.userId]);

  // 1) 최초 상태를 서버에서 조회 (각 카드별)
  const { data, isLoading: isInitLoading } = useQuery({
    queryKey: ['wishlistCount', cardId],
    queryFn: () => getWishlistCountByCard(cardId),
    enabled: Number.isFinite(cardId),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

  const wished = Boolean(data?.wishedByMe);
  const key = ['wishlistCount', cardId] as const;

  // 공통 페이로드
  const buildReq = (): WishlistMutateRequest | null => {
    if (!currentUserId) return null;
    return { userId: currentUserId, cardId };
  };

  const invalidateMyWishlist = async () => {
    if (currentUserId) {
      await qc.invalidateQueries({ queryKey: ['wishlist', currentUserId] });
    }
  };

  const addMut = useMutation({
    mutationFn: async () => {
      const req = buildReq();
      if (!req) throw new Error('AUTH_REQUIRED');
      await addWishlist(req);
    },
    onMutate: async () => {
      await qc.cancelQueries({ queryKey: key });   // 💥 레이스 차단
      const prev = qc.getQueryData<WishlistCountResponse>(key);
      // 낙관치
      qc.setQueryData<WishlistCountResponse>(key, (old) => {
        const base = old ?? { cardId, wishCount: 0, wishedByMe: false };
        return { ...base, wishedByMe: true };
      });
      onChange?.(true);
      return { prev }; // 스냅샷 저장
    },
    onError: (err, _v, ctx) => {
      if ((err as Error)?.message === 'AUTH_REQUIRED') onAuthRequired?.();
      // 롤백
      if (ctx?.prev) qc.setQueryData(key, ctx.prev);
      else qc.setQueryData<WishlistCountResponse>(key, { cardId, wishCount: 0, wishedByMe: false });
      onChange?.(false);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: key });     // 최신값 재검증
      invalidateMyWishlist();
    },
  });

  const removeMut = useMutation({
    mutationFn: async () => {
      const req = buildReq();
      if (!req) throw new Error('AUTH_REQUIRED');
      await removeWishlist(req);
    },
    onMutate: async () => {
      await qc.cancelQueries({ queryKey: key });
      const prev = qc.getQueryData<WishlistCountResponse>(key);
      qc.setQueryData<WishlistCountResponse>(key, (old) => {
        const base = old ?? { cardId, wishCount: 0, wishedByMe: true };
        return { ...base, wishedByMe: false };
      });
      onChange?.(false);
      return { prev };
    },
    onError: (err, _v, ctx) => {
      if ((err as Error)?.message === 'AUTH_REQUIRED') onAuthRequired?.();
      if (ctx?.prev) qc.setQueryData(key, ctx.prev);
      else qc.setQueryData<WishlistCountResponse>(key, { cardId, wishCount: 0, wishedByMe: true });
      onChange?.(true);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: key });
      invalidateMyWishlist();
    },
  });

  const pending = addMut.isPending || removeMut.isPending;
  const loading = isInitLoading || pending;

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // 카드 전체가 Link일 수 있으니 버블링 차단
    e.preventDefault();
    e.stopPropagation();

    if (!currentUserId) {
      onAuthRequired?.();
      return;
    }
    if (loading) return;  
    wished ? removeMut.mutate() : addMut.mutate();
  };

  const isIcon = variant === 'icon-overlay';
  const btnSizeClass = size === 'lg' ? 'h-10 w-10' : size === 'md' ? 'h-9 w-9' : 'h-8 w-8';

  return (
    <Button
      type="button"
      aria-label={wished ? '위시 해제' : '위시에 추가'}
      aria-pressed={wished}
      disabled={pending}
      onClick={handleClick}
      size="sm"
      variant={isIcon ? 'secondary' : 'ghost'}
      className={cn(
        isIcon
          ? `p-0 rounded-full bg-white/90 hover:bg-white border border-gray-200 shadow-sm ${btnSizeClass}`
          : 'gap-1 px-2 py-1 h-8',
        wished && (isIcon ? 'ring-2 ring-pink-300' : 'bg-pink-50'),
        className
      )}
    >
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Heart className={cn('h-4 w-4', wished && 'fill-pink-500 stroke-pink-500')} />
      )}
      {variant === 'inline' && (
        <span className="text-xs text-gray-700">{wished ? '위시됨' : '위시'}</span>
      )}
    </Button>
  );
}
