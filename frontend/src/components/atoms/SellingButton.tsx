// src/components/atoms/SellingButton.tsx
'use client';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useSellingDialog } from '@/store/sellingDialog';
import { useMyUserId } from '@/hooks/useMyUserId';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getListingByNftId, cancelListing } from '@/api/selling';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

type Props = {
  nftId: number;
  initialStatus?: string; // "NOT_SALE" | "ON_SALE" 등
  className?: string;
  variant?: 'default' | 'outline' | 'ghost' | 'secondary';
};

export default function SellingButton({ nftId, initialStatus = 'NOT_SALE', className, variant = 'default' }: Props) {
  const router = useRouter();
  const openDialog = useSellingDialog(s => s.openDialog);
  const myUserId = useMyUserId();
  const qc = useQueryClient();

  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [isListedLocal, setIsListedLocal] = React.useState(() => initialStatus !== 'NOT_SALE');

  // 추가
  React.useEffect(() => {
    setIsListedLocal(initialStatus !== 'NOT_SALE');
  }, [initialStatus]);  

  // 취소 시에만 listingId가 필요 → 그때 조회
  const ensureListingId = React.useCallback(async (): Promise<number | null> => {
    try {
      const listing = await getListingByNftId(nftId);
      if (listing && typeof listing.id === 'number') return listing.id;
      return null;
    } catch {
      return null;
    }
  }, [nftId]);

  const { mutate: doCancel, isPending } = useMutation({
    mutationFn: async () => {
      if (!myUserId) throw new Error('user not found');
      const listingId = await ensureListingId();
      if (!listingId) throw new Error('listing not found');
      await cancelListing(listingId, { sellerId: myUserId });
    },
    onSuccess: async () => {
      setIsListedLocal(false); // 낙관적 UI 전환
      await qc.invalidateQueries({ queryKey: ['listingByNft', nftId] });
      await qc.invalidateQueries({ queryKey: ['listings'] });
      await qc.invalidateQueries({ queryKey: ['me'] });
      setConfirmOpen(false);
      toast.success('판매가 취소되었습니다.')
      router.refresh();
    },
    onError: (e) => {
      console.error('판매 취소 실패:', e);
      toast.error('판매 취소 실패입니다. 잠시 후 다시 시도해주세요.')
      router.refresh();
    }
  });

  const label = isPending ? '처리 중…' : isListedLocal ? '판매 취소' : '판매하기';

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isListedLocal) {
      setConfirmOpen(true);
    } else {
      openDialog({ nftId });
    }
  };

  return (
    <>
      <Button
        type="button"
        variant={variant}
        className={cn('w-full rounded-full btn-holo-fill text-white', className)}
        onClick={handleClick}
        disabled={isPending}
      >
        {label}
      </Button>

      <AlertDialog open={confirmOpen} onOpenChange={(o) => { if (!isPending) setConfirmOpen(o); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>판매 등록을 취소할까요?</AlertDialogTitle>
            <AlertDialogDescription>취소 후에는 복구할 수 없습니다.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>아니오</AlertDialogCancel>
            <AlertDialogAction onClick={() => doCancel()} disabled={isPending}>
              {isPending ? '취소 중…' : '취소'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
