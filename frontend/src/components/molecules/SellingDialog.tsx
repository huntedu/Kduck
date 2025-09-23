// src/components/molecules/SellingDialog.tsx
'use client';

import * as React from 'react';
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { useSellingDialog } from '@/store/sellingDialog';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createListing } from '@/api/selling';
import { useMyUserId } from '@/hooks/useMyUserId';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

export default function SellingDialog() {
  const { open, nftId, closeDialog } = useSellingDialog();
  if (!open || !nftId) return null;

  return <SellingDialogInner nftId={nftId} onClose={closeDialog} />;
}

function SellingDialogInner({ nftId, onClose }: { nftId: number; onClose: () => void }) {
  const qc = useQueryClient();
  const router = useRouter();
  const myUserId = useMyUserId();

  const [price, setPrice] = React.useState('');
  const [durationDays, setDurationDays] = React.useState(7);

  const toKstIso = React.useCallback((dt: Date) => {
    const tz = 'Asia/Seoul';
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: tz, hour12: false,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    }).format(dt).replace(',', '');
    return new Date(parts).toISOString();
  }, []);

  const { mutate, isPending } = useMutation({
    mutationFn: async () => {
      if (!myUserId) throw new Error('User ID missing');
      const payload = {
        sellerId: Number(myUserId),
        nftId,
        price: Number(price),
        // 서버 스펙에 맞춰 duration 또는 expiresAt 중 하나만 사용
        // duration: durationDays,
        expiresAt: toKstIso(new Date(Date.now() + durationDays * 86400000)),
      };
      await createListing(payload as any);
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['listingByNft', nftId] });
      await qc.invalidateQueries({ queryKey: ['listings'] });
      await qc.invalidateQueries({ queryKey: ['me'] });
      onClose();
      toast.success('판매 등록되었습니다.');
      window.location.reload();
    },
    onError: (e) => {
      console.error('판매 등록 실패:', e);
    },
  });

  // 인너는 항상 열린 상태로만 렌더되므로 open={true}
  return (
    <AlertDialog open={true} onOpenChange={(next) => { if (!isPending && !next) onClose(); }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>카드 판매 등록</AlertDialogTitle>
          <AlertDialogDescription>가격과 만료일을 설정해 리스팅을 생성합니다.</AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-3 my-4">
          <Input
            type="number"
            inputMode="decimal"
            placeholder="판매 가격(소보로)"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            disabled={isPending}
          />
          <select
            className="border rounded px-2 py-2 w-full"
            value={durationDays}
            onChange={(e) => setDurationDays(Number(e.target.value))}
            disabled={isPending}
          >
            <option value={1}>1일</option>
            <option value={7}>7일</option>
            <option value={30}>30일</option>
          </select>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>취소</AlertDialogCancel>
          <AlertDialogAction
            disabled={isPending || !price || Number(price) <= 0}
            onClick={() => mutate()}
          >
            {isPending ? '등록 중…' : '판매 등록'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
