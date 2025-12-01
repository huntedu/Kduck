// src/components/molecules/SellingDialog.tsx
'use client';
import * as React from 'react';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription, DialogClose } from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction
} from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from '@/components/ui/input';
import { useSellingDialog } from '@/store/sellingDialog';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createListing } from '@/api/selling';
import { useMyUserId } from '@/hooks/useMyUserId';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Label } from '@/components/ui/label';
import Image from "next/image";


const FEE_RATE = 0.05; // 수수료 가정값. BE와 합의 후 변경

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

  // 예상 수익 계산
  // const validPrice = typeof price === 'number' && Number.isFinite(price) && price > 0;
  // const netProfit = validPrice ? Math.floor(price * (1 - FEE_RATE)) : 0;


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
      toast.success('판매 등록이 완료되었습니다');
      onClose();
      router.refresh();
      // window.location.reload();
    },
    onError: (e) => {
      // console.error('판매 등록 실패:', e);
    },
  });

  // 인너는 항상 열린 상태로만 렌더되므로 open={true}
  return (
    <>
    <Dialog open={true} onOpenChange={(next) => { if (!isPending && !next) onClose(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center space-y-1 sm:text-center">
          <DialogTitle className='text-2xl font-bold'>카드 판매 등록</DialogTitle>
          <DialogDescription>가격과 만료일을 설정해 해당 카드를 판매합니다</DialogDescription>
        </DialogHeader>

        {/* 카드 정보 */}

        {/* 판매 가격 */}
        <div className="space-y-2">
          <Label className="text-sm">판매 가격 (소보로)</Label>
          <div className="w-full rounded-md border-gradient">
          <Input
            type="number"
            inputMode="decimal"
            pattern="[0-9]*"
            placeholder="예: 1000"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            disabled={isPending}
          />
          </div>
        </div>

        {/* 판매 기간 */}
        <div className="space-y-2">
          <Label className="text-sm">판매 기간</Label>
            <Select value={String(durationDays)} onValueChange={(v)=> setDurationDays(Number(v) as 1|7|30)}>
              <SelectTrigger className="w-full border-gradient">
                <SelectValue placeholder="기간 선택" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1일</SelectItem>
                <SelectItem value="7">7일</SelectItem>
                <SelectItem value="30">30일</SelectItem>
              </SelectContent>
            </Select>
        </div>

        {/* 예상 수익 */}
        {/* <div className="space-y-2">
          <Label className="text-sm">예상 수익</Label>
        </div>
        <div className="rounded-md border p-3 text-sm bg-muted space-y-1">
          <div className="flex justify-between">
            <span>수수료</span><span>{FEE_RATE*100}%</span>
          </div>
          <div className="flex justify-between">
            <span>예상 수익</span>
            <span>{validPrice ? netProfit.toLocaleString() : '-'} 소보로</span>
          </div>
        </div> */}

        <DialogFooter className="mt-5 grid grid-cols-2 gap-12 justify-center sm:justify-center sm:grid-cols-2">
          <Button 
            variant="outline"
            className='btn w-full cursor-pointer' 
            disabled={isPending}
            onClick={() => onClose()}
          >
            닫기  
          </Button>
          <Button
            className="btn-holo-fill text-white w-full cursor-pointer"
            disabled={isPending || !price || Number(price) <= 0}
            onClick={() => mutate()}
          >
            {isPending ? '등록 중…' : '판매 등록'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    {/* 확인 모달 */}

    </>
    
  );
}
