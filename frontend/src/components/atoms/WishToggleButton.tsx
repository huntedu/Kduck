// src/components/atoms/WishToggleButton.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { addWishlist, getWishlistCountByCard, removeWishlist } from '@/api/wishlist/index';
import type { WishlistCountResponse, WishlistMutateRequest } from '@/api/wishlist/types';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Heart, Loader2 } from 'lucide-react';
import { useMyUserId } from '@/hooks/useMyUserId';

type Props = {
  cardId: number;
  userId?: number;
  onAuthRequired?: () => void;
  variant?: 'icon-overlay' | 'inline';
  className?: string;
  size?: 'sm' | 'md' | 'lg';
};

export function WishToggleButton({
  cardId,
  userId: propUserId,
  onAuthRequired,
  variant = 'icon-overlay',
  className,
  size = 'sm',
}: Props) {
  const qc = useQueryClient();
  const myUserId = useMyUserId();
  const userId = propUserId ?? myUserId;
  const key = ['wishlistCount', cardId, userId] as const;

  // 1) 최초 상태를 서버에서 조회 (각 카드별)
  const { data, isLoading } = useQuery({
    queryKey: key,
    queryFn: () => getWishlistCountByCard(cardId, userId ?? undefined),
    enabled: Number.isFinite(cardId) && Boolean(userId),
    staleTime: 60_000,
  });
  
  // 내부 위시 상태 로컬 관리
  const [localWished, setLocalWished] = useState(false);

  // 서버 상태 동기화: data 수신 시 localWished 동기화
  useEffect(() => {
    if (data?.wishedByMe !== undefined) {
      setLocalWished(data.wishedByMe);
    }
  }, [data?.wishedByMe]);

  // 공통 페이로드
  const buildReq = (): WishlistMutateRequest | null => {
    if (!userId) {
      onAuthRequired?.();
      return null;
    }
    return { userId, cardId };
  };

  const addMut = useMutation({
    mutationFn: async () => {
      const req = buildReq();
      if (!req) throw new Error('AUTH_REQUIRED');
      await addWishlist(req);
    },
    onError: (err) => { if ((err as Error)?.message === 'AUTH_REQUIRED') onAuthRequired?.(); },
    onSuccess: () => { }, // console.log('위시리스트 추가 성공');
    onSettled: () => { qc.invalidateQueries({ queryKey: key }); },
  });

  const removeMut = useMutation({
    mutationFn: async () => {
      const req = buildReq();
      if (!req) throw new Error('AUTH_REQUIRED');
      await removeWishlist(req);
    },
    onError: (err) => { 
      // console.error('위시리스트 삭제 실패:', err);
      if ((err as Error)?.message === 'AUTH_REQUIRED') onAuthRequired?.(); 
    },
    onSuccess: () => {
      // console.log('위시리스트 삭제 성공');
    },
    onSettled: () => { qc.invalidateQueries({ queryKey: key }); },
  });

  const pending = addMut.isPending || removeMut.isPending;
  const loading = isLoading || pending;

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // 카드 전체가 Link일 수 있으니 버블링 차단
    e.preventDefault();
    e.stopPropagation();
    if (loading) return;

    // userId가 없으면 인증 필요
    if (!userId) {
      onAuthRequired?.();
      return;
    }

    // 클릭 시 로컬 로컬 상태 즉시 반전하여 UI 즉시 변경
    setLocalWished((prev) => !prev);

    // API 호출은 이전 상태 기준으로 판단 (즉, 기존 값이 true면 삭제 요청)
    if (localWished) {
      removeMut.mutate();
    } else {
      addMut.mutate();
    }
  };

  const wished = localWished; // UI 렌더에 사용할 wished는 localWished 기반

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
          ? `p-0 rounded-full bg-white/90 hover:bg-white border border-gray-200 shadow-sm ${btnSizeClass} relative z-[60]`
          : 'gap-1 px-2 py-1 h-8 relative z-[60]',
        wished && (isIcon ? 'ring-2 ring-pink-300' : 'bg-pink-50'),
        className
      )}
    >
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Heart className={cn('h-4 w-4 dark:text-gray-600', wished && 'fill-pink-500 stroke-pink-500' )} />
      )}
      {variant === 'inline' && (
        <span className="text-xs text-gray-700">{wished ? '위시됨' : '위시'}</span>
      )}
    </Button>
  );
}
