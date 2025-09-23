// src/components/organisms/SellDialog.tsx
"use client";
import Image from "next/image";
import { useSellDialog } from "@/store/sellDialog";
import { useCreateListing } from "@/hooks/useListingMutations";
import { expiresAtFromDays } from "@/lib/time";
import { useAuthStore } from "@/store/auth";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

const FEE_RATE = 0.05; // 수수료 가정값. BE와 합의 후 변경

export default function SellDialog() {
  const { open, preview, price, durationDays, confirming, setConfirming, closeDialog, nftId, setPrice, setDuration } = useSellDialog();
  const me = useAuthStore((s)=> s.user); // me?.userId 사용
  const { mutateAsync, isPending } = useCreateListing(me?.userId);

  const validPrice = typeof price === 'number' && Number.isFinite(price) && price > 0;
  const net = validPrice ? Math.floor(price * (1 - FEE_RATE)) : 0;

  const onConfirm = async () => {
    if (!me?.userId || !nftId || !validPrice) return;
    try {
      await mutateAsync({
        sellerId: me.userId,
        nftId,
        price,
        expiresAt: expiresAtFromDays(durationDays),
      });
      toast.success('판매가 등록되었습니다.');
      setConfirming(false);
      closeDialog();
    } catch (e: any) {
      const msg =
        e?.response?.status === 409 ? '이미 판매 중입니다.'
      : e?.response?.status === 403 ? '내 소유가 아닙니다.'
      : e?.response?.status === 400 ? '가격/기간을 확인하세요.'
      : '판매 등록 실패';
      toast.error(msg);
      setConfirming(false);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={(v)=> !v && closeDialog()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="text-center space-y-1 sm:text-center">
            <DialogTitle className='text-2xl font-bold'>판매 등록</DialogTitle>
          </DialogHeader>

          {/* 1) 카드 정보 */}
          <div className="flex items-center gap-3">
            <div className="relative aspect-[2/3] shrink-0 w-28 sm:w-32 overflow-hidden rounded">
              {preview?.imageUrl && (
                <Image 
                  src={preview.imageUrl} 
                  alt={preview?.title ?? ''} 
                  fill 
                  className="object-cover" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold line-clamp-1">{preview?.title ?? '-'}</div>
              <div className="text-xs text-muted-foreground">시리얼 #{preview?.serial ?? 0}</div>
            </div>
          </div>

          {/* 2) 판매 가격 */}
          <div className="space-y-2">
            <Label className="text-sm">판매 가격 (소보로)</Label>
            <div className='w-full rounded-md border-gradient'>
            <Input
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="예: 1000"
              value={price}
              onChange={(e) => {
                const v = e.target.value.replace(/\D+/g, '');
                setPrice(v === '' ? '' : Number(v));
              }}
            />
            </div>
            
          </div>

          {/* 3) 판매 기간 */}
          <div className="space-y-2">
            <Label className="text-sm">판매 기간</Label>
            <Select value={String(durationDays)} onValueChange={(v)=> setDuration(Number(v) as 7|14|30)}>
              <SelectTrigger className="w-full border-gradient">
                <SelectValue placeholder="기간 선택" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">7일</SelectItem>
                <SelectItem value="14">14일</SelectItem>
                <SelectItem value="30">30일</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 4) 예상 수익 */}
          <div className="space-y-2">
            <Label className="text-sm">예상 </Label>
          </div>
          <div className="rounded-md border p-3 text-sm bg-muted space-y-1">
            <div className="flex justify-between">
              <span>수수료</span><span>{FEE_RATE*100}%</span>
            </div>
            <div className="flex justify-between">
              <span>예상 수익</span>
              <span>{validPrice ? net.toLocaleString() : '-'} 소보로</span>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={closeDialog}>취소</Button>
            <Button
              className="btn-holo-fill text-white"
              disabled={!validPrice}
              onClick={()=> setConfirming(true)}
            >
              판매하기
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 확인 모달 */}
      <AlertDialog open={confirming} onOpenChange={(v)=> !v && setConfirming(false)}>
        <AlertDialogContent>
          <AlertDialogHeader className="text-center space-y-1 sm:text-center">
            <AlertDialogTitle>이 가격과 기간으로 판매 등록할까요?</AlertDialogTitle>
          </AlertDialogHeader>
          <div className="text-sm space-y-1">
            <div>가격: <b>{validPrice ? price.toLocaleString() : '-'}</b> 소보로</div>
            <div>기간: <b>{durationDays}일</b></div>
            <div>예상 수령액: <b>{validPrice ? net.toLocaleString() : '-'}</b></div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={()=> setConfirming(false)}>아니오</AlertDialogCancel>
            <AlertDialogAction onClick={onConfirm} disabled={isPending}>
              예
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
