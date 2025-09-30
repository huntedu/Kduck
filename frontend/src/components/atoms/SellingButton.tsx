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
import { getRemainingTime } from '@/utils/timeUtils';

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

  const [infoOpen, setInfoOpen] = React.useState(false);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [listingInfo, setListingInfo] = React.useState<null | {
    id: number;
    price: number;
    expiresAt: string;
  }>(null);
  const [remainingTime, setRemainingTime] = React.useState('');
  const [isListedLocal, setIsListedLocal] = React.useState(() => initialStatus !== 'NOT_SALE');

  React.useEffect(() => {
    setIsListedLocal(initialStatus !== 'NOT_SALE');
  }, [initialStatus]);

  React.useEffect(() => {
    if (!infoOpen || !listingInfo) return;

    setRemainingTime(getRemainingTime(listingInfo.expiresAt));

    const timer = setInterval(() => {
      setRemainingTime(getRemainingTime(listingInfo.expiresAt));
    }, 1000);

    return () => clearInterval(timer);
  }, [infoOpen, listingInfo]);

  // 판매 취소 API 호출 뮤테이션
  const { mutate: doCancel, isPending } = useMutation({
    mutationFn: async () => {
      if (!myUserId) throw new Error('user not found');
      if (!listingInfo) throw new Error('listing not found');
      await cancelListing(listingInfo.id, { sellerId: myUserId });
    },
    onSuccess: async () => {
      setIsListedLocal(false); // 낙관적 UI 전환
      setConfirmOpen(false);
      setInfoOpen(false);
      setListingInfo(null);
      await qc.invalidateQueries({ queryKey: ['listingByNft', nftId] });
      await qc.invalidateQueries({ queryKey: ['listings'] });
      await qc.invalidateQueries({ queryKey: ['me'] });
      toast.success('판매가 취소되었습니다.');
      router.refresh();
    },
    onError: (e) => {
      // console.error('판매 취소 실패:', e);
      toast.error('판매 취소 실패입니다. 잠시 후 다시 시도해주세요.');
      router.refresh();
    }
  });

  // 버튼 클릭 핸들러: 판매 등록시 판매 정보 보기 모달 열기, 아니면 판매 등록 다이얼로그
  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isListedLocal) {
      try {
        const listing = await getListingByNftId(nftId);
        if (listing) {
          setListingInfo(listing);
          setInfoOpen(true);
        } else {
          toast.error('판매 정보를 불러오지 못했습니다.');
        }
      } catch {
        toast.error('판매 정보를 불러오지 못했습니다.');
      }
    } else {
      openDialog({ nftId });
    }
  };

  // 판매 정보 모달 내 취소 버튼 클릭 시 취소 확인 모달 오픈
  const onOpenCancelConfirm = () => {
    setInfoOpen(false);
    setConfirmOpen(true);
  };

  const label = isPending ? '처리 중…' : isListedLocal ? '판매 정보 보기' : '판매하기';

  const buttonClasses = isListedLocal
    ? 'w-full rounded-full border-gradient text-black dark:text-white cursor-pointer' // 판매 정보 보기 버튼 스타일 예시
    : 'w-full rounded-full btn-holo-fill text-white cursor-pointer'; // 기본 판매하기 버튼 스타일

  const buttonVariant = isListedLocal ? 'outline' : 'default';
  
  return (
    <>
      <Button
        type="button"
        variant={buttonVariant}
        className={cn(buttonClasses, className)}
        onClick={handleClick}
        disabled={isPending}
      >
        {label}
      </Button>

      {/* 판매 정보 보기 모달 */}
      <AlertDialog open={infoOpen} onOpenChange={(open) => { if (!isPending) setInfoOpen(open); }}>
        <AlertDialogContent className="sm:max-w-md word-break">
          <AlertDialogHeader>
            <AlertDialogTitle className='text-center space-y-1 sm:text-center text-2xl font-bold'>판매 정보</AlertDialogTitle>
            <AlertDialogDescription className="mt-3 text-base space-y-1">
              <p>가격: <span className="font-bold">{listingInfo?.price.toLocaleString()}</span> 소보로</p>
              <p>판매 종료까지 남은 시간: <span className="font-bold">{remainingTime}</span></p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-3 grid grid-cols-2 gap-7 justify-center sm:justify-center sm:flex-row">
            <AlertDialogCancel className='btn cursor-pointer' onClick={() => setInfoOpen(false)} disabled={isPending}>닫기</AlertDialogCancel>
            <AlertDialogAction className="btn-holo-fill text-white cursor-pointer" onClick={onOpenCancelConfirm} disabled={isPending}>
              판매 취소
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 판매 취소 확인 모달 */}
      <AlertDialog open={confirmOpen} onOpenChange={(open) => { if (!isPending) setConfirmOpen(open); }}>
        <AlertDialogContent>
          <AlertDialogHeader className="text-center space-y-3 sm:text-center mb-4">
            <AlertDialogTitle>판매 등록을 취소할까요?</AlertDialogTitle>
            <AlertDialogDescription>취소 후에는 복구할 수 없습니다.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="grid grid-cols-2 gap-9">
            <AlertDialogCancel 
              onClick={() => setConfirmOpen(false)} disabled={isPending}
              className="btn cursor-pointer"
            >
              아니오
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => doCancel()} 
              disabled={isPending}
              className="btn-holo-fill cursor-pointer"
            >
              {isPending ? '취소 중…' : '취소'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
