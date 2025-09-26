// src/components/organisms/NftOfferDialog.tsx
"use client";
import { useEffect, useMemo, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useOfferDialog } from '@/store/offerDialog';
import { createOfferForNft, isDuplicateOfferError } from '@/api/offer';
import type { OfferDuration } from '@/api/offer/types';


const DURATIONS: OfferDuration[] = [1, 2, 3] as const; // 전송용 (일 단위)
const AFTER_URL = '/profile/my/dashboard';

export default function NftOfferDialog() {
  const router = useRouter();
  const { isOpen, mode, nftId, preview, close } = useOfferDialog();

  // 이 다이얼로그는 NFT 전용이므로 mode==='nft' 아닐 땐 닫힘 상태로 둠
  const open = isOpen && mode === 'nft';

  // form state
  const [price, setPrice] = useState<string>('');
  const [duration, setDuration] = useState<OfferDuration>(1); // 일 단위

  useEffect(() => {
    if (!open) return;
    setPrice('');
    setDuration(1);
  }, [open]);

  const priceValue = useMemo(() => {
    const v = Number(String(price).replace(/[^\d]/g, ''));
    return Number.isFinite(v) ? v : 0;
  }, [price]);

  const submitDisabled = !nftId || priceValue < 1 || !DURATIONS.includes(duration);

  const mNft = useMutation({ mutationFn: createOfferForNft });

  const onSubmit = async () => {
    if (!nftId) return;

    try {
      await mNft.mutateAsync({ 
        nftId, 
        price: priceValue, 
        duration: duration
      });
      toast.success('오퍼 완료! 오퍼/대시보드 페이지로 이동합니다!');
      close();
      router.replace(AFTER_URL);
    } catch (e: any) {
      const s = e?.status ?? e?.response?.status;
      if (s === 401 || s === 403) {
        toast.error('로그인이 필요합니다.');
        close();
        return;
      }
      if (isDuplicateOfferError(e)) {
        toast.error('이미 보낸 오퍼가 진행 중입니다.');
        return;
      }
      toast.error('오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => (!o ? close() : null)}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-center space-y-1 sm:text-center">
          <DialogTitle className="text-2xl font-bold">오퍼 보내기</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            오퍼로 원하는 NFT를 획득하세요
          </DialogDescription>
        </DialogHeader>

        {/* 프리뷰 */}
        <section className="space-y-3">
          <Card className="p-4 rounded-xl border-gradient">
            <div className="flex items-center gap-4">
              <div className="relative w-28 sm:w-32 aspect-[2/3] overflow-hidden rounded-md bg-muted/30">
                <Image
                  src={preview?.imageUrl || '/placeholder.png'}
                  alt={preview?.title || 'NFT 썸네일'}
                  fill
                  sizes="(max-width: 640px) 112px, 128px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1 space-y-3">
                <p className="text-base font-semibold leading-tight line-clamp-2" title={preview?.title || ''}>
                  {preview?.title || 'NFT 제목'}
                </p>
                <p className="text-sm text-muted-foreground">시리얼 넘버 #{preview?.serial ?? '-'}</p>
              </div>
            </div>
          </Card>
        </section>

        {/* 금액 */}
        <section className="space-y-2">
          <Label>오퍼 금액 (소보로)</Label>
          <div className="w-full rounded-md border-gradient">
            <Input
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="예: 1000"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>
        </section>

        {/* 만료 시간:  화면 표시는 시간(24/48/72), 값은 일(1/2/3) */}
        <section className="space-y-2">
          <Label>오퍼 만료 시간</Label>
          <Select value={String(duration)} onValueChange={(v) => setDuration(Number(v) as OfferDuration)}>
            <SelectTrigger className="w-full border-gradient">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DURATIONS.map((d) => (
                <SelectItem key={d} value={String(d)}>
                  {d * 24}시간
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </section>

        {/* 안내 */}
        <section className="space-y-2">
          <Label>안내사항</Label>
          <div className="rounded-md border p-3 text-sm bg-muted space-y-1">
            <p>상대가 수락하면 거래가 바로 체결되며 거래는 선착순으로 진행됩니다</p>
            <p>만료 전까지 오퍼/대시보드에서 취소 가능합니다</p>
          </div>
        </section>

        <div className="mt-4 flex gap-2">
          <Button variant="outline" className="flex-1 btn" onClick={close} disabled={mNft.isPending}>
            취소
          </Button>
          <Button className="flex-1 btn btn-holo-fill" onClick={onSubmit} disabled={submitDisabled || mNft.isPending}>
            {mNft.isPending ? '전송 중…' : '오퍼 보내기'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
