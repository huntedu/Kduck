// src/components/organisms/CardOfferDialog.tsx
'use client';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner'
import { useEffect, useMemo, useState, useId } from 'react';
import Image from 'next/image';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card } from '@/components/ui/card';
import { useOfferDialog } from '@/store/offerDialog';
import { useAuthStore } from '@/store/auth';
import { createOfferForCard, createOfferForNft, getOfferTargetsByCard, isDuplicateOfferError } from '@/api/offer';
import { getCardById } from '@/api/card';
import type { OfferDuration, OfferTarget } from '@/api/offer/types';


const DURATIONS: OfferDuration[] = [1, 2, 3] as const; // 전송용 (일 단위) 
const AFTER_URL = '/profile/my/dashboard';

export default function CardOfferDialog() {
  const router = useRouter();
  const { isOpen, cardId, mode: storeMode, nftId: storeNftId, close } = useOfferDialog();
  const user = useAuthStore((s) => s.user);

  // form
  const [mode, setMode] = useState<'card' | 'nft'>('card');
  const [price, setPrice] = useState<string>('');
  const [duration, setDuration] = useState<OfferDuration>(1); // 일 단위
  const [nftId, setNftId] = useState<number | undefined>(undefined);
  

  useEffect(() => {
    if (!isOpen) return;
    setMode(storeMode ?? 'card');
    setDuration(1);
    setPrice('');
    setNftId(storeNftId ?? undefined);
  }, [isOpen, storeMode, storeNftId]);

  // ids for radios
  const uid = useId();
  const idAll = `${uid}-offer-card`;
  const idNft = `${uid}-offer-nft`;

  // 1) card summary
  const { data: cardDetail } = useQuery({
    queryKey: ['cardSummary', cardId],
    queryFn: () => getCardById(cardId as number),
    enabled: isOpen && !!cardId,
    staleTime: 60_000,
  });

  // owners list
  const {
    data: targets = [],
    isLoading: ownersLoading,
    isError: ownersError,
    refetch,
  } = useQuery<OfferTarget[]>({
    queryKey: ['offerTargets', cardId],
    queryFn: () => getOfferTargetsByCard(cardId as number),
    enabled: isOpen && !!cardId && !!user,
    staleTime: 60_000,
  });

  const nftSelectable = targets.length > 0;
  useEffect(() => {
    if (isOpen && mode === 'nft' && !nftSelectable) setMode('card');
    if (isOpen && nftSelectable && storeMode === 'nft' && storeNftId) setNftId(storeNftId);
    else if (isOpen && nftSelectable && nftId == null) setNftId(targets[0]?.nftId);
  }, [isOpen, mode, nftSelectable, targets, storeMode, storeNftId, nftId]);

  const priceValue = useMemo(() => {
    const v = Number(String(price).replace(/[^\d]/g, ''));
    return Number.isFinite(v) ? v : 0;
  }, [price]);

  const submitDisabled =
    !user || !cardId || priceValue < 1 || !DURATIONS.includes(duration) || (mode === 'nft' && !nftId);

  // mutations
  const mCard = useMutation({ mutationFn: createOfferForCard });
  const mNft = useMutation({ mutationFn: createOfferForNft });

  const me = user?.userId;

  const onSubmit = async () => {
    if (!user) {
      toast.error('로그인 후 이용 가능합니다'); 
      close();
      return;
    }

    // 자기 자신 금지
    if (mode === 'nft') {
      const target = targets.find(t => t.nftId === nftId);
      if (target && target.ownerId === me) {
        alert('내 소유 NFT에는 오퍼를 보낼 수 없습니다');
        return;
      }
    } else { // card 전체
      if (targets.length > 0 && !targets.some(t => t.ownerId !== me)) {
        alert('본인 외 수신자가 없어 오퍼를 보낼 수 없습니다');
        return;
      }
    }

    // 오퍼 발송
    try {
      if (mode === 'card') {
        await mCard.mutateAsync({ cardId: cardId as number, price: priceValue, duration });
      } else {
        await mNft.mutateAsync({ nftId: nftId as number, price: priceValue, duration });
      }
      // alert('오퍼 완료! 오퍼/대시보드에서 상태를 확인할 수 있습니다');
      toast.success('오퍼 완료! 오퍼/대시보드 페이지로 이동합니다!');
      close();
      router.push(AFTER_URL); 
      // router.replace(AFTER_URL); // 뒤로가기 시 모달로 안 돌아오게 하려면 replace
    } catch (e: any) {
      const s = e?.status ?? e?.response?.status;
      if (s === 401 || s === 403) {
        toast.error('로그인이 필요합니다');
        close();
        return;
      }
      if (isDuplicateOfferError(e)) {
        toast.error('이미 보낸 오퍼가 진행 중입니다');
        return;
      }
      toast.error('오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
    }
  };

  const loading = ownersLoading || mCard.isPending || mNft.isPending;

  return (
    <Dialog open={isOpen} onOpenChange={(o) => (!o ? close() : null)}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-center space-y-1 sm:text-center">
          <DialogTitle className='text-2xl font-bold'>오퍼 보내기</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            오퍼로 원하는 카드를 획득하세요
          </DialogDescription>
        </DialogHeader>

        {/* 1. 오퍼 대상 카드 */}
        <section className="space-y-3">
          <Label className="text-sm font-semibold">오퍼 방식 선택</Label>
          <Card className="p-4 rounded-xl border-gradient">
            <div className="flex items-start gap-4">
              {/* left: 2:3 thumbnail */}
              <div className="shrink-0 w-28 sm:w-32">
                <div className="relative aspect-[2/3] w-full overflow-hidden rounded-md bg-muted/30">
                  <Image
                    src={cardDetail?.card.imgUrl ?? '/placeholder.png'}
                    alt={cardDetail?.card.title ?? '카드 썸네일'}
                    fill
                    sizes="(max-width: 640px) 112px, 128px"
                    className="object-cover"
                  />
                </div>
              </div>

              {/* right: title + radios */}
              <div className="min-w-0 flex-1 space-y-3">
                <p className="text-base font-semibold leading-tight">
                  {cardDetail?.card.title ?? '카드 이름'}
                </p>

                <RadioGroup
                  name="offerTarget"
                  value={mode}
                  onValueChange={(v) => setMode(v as 'card' | 'nft')}
                  className="space-y-4"
                >
                  {/* all owners */}
                  <div
                    className="flex items-start gap-3 cursor-pointer"
                    onClick={() => setMode('card')}
                    onKeyDown={(e) => e.key === 'Enter' && setMode('card')}
                    role="button"
                    tabIndex={0}
                  >
                    <RadioGroupItem id={idAll} value="card" />
                    <div className="min-w-0">
                      <Label htmlFor={idAll} className="font-medium cursor-pointer">
                        모든 소유자에게 보내기
                      </Label>
                      <p className="text-xs text-muted-foreground mt-1">
                        카드를 소유한 모든 소유자에게 전송합니다
                      </p>
                    </div>
                  </div>

                  {/* specific serial */}
                  <div
                    className={`flex items-start gap-3 ${!nftSelectable ? 'opacity-60' : 'cursor-pointer'}`}
                    onClick={() => nftSelectable && setMode('nft')}
                    onKeyDown={(e) => nftSelectable && e.key === 'Enter' && setMode('nft')}
                    role="button"
                    tabIndex={0}
                  >
                    <RadioGroupItem id={idNft} value="nft" disabled={!nftSelectable || ownersLoading} />
                    <div className="min-w-0 flex-1">
                      <Label htmlFor={idNft} className="font-medium cursor-pointer">
                        특정 일련번호 소유자에게만 보내기
                      </Label>
                      <p className="text-xs text-muted-foreground mt-1">
                        특정 일련번호의 카드 소유자에게만 전송합니다
                      </p>

                      {/* 항상 보이되, nft 모드일 때만 활성화 */}
                      <div
                        className="mt-2 w-full"
                        onClick={(e) => {
                          if (mode !== 'nft') e.stopPropagation(); // 비활성 상태에서 행 클릭 전파 방지
                        }}
                      >
                        <Select
                          value={nftId ? String(nftId) : undefined}
                          onValueChange={(v) => setNftId(Number(v))}
                          disabled={mode !== 'nft' || !nftSelectable || ownersLoading}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder={ownersLoading ? '불러오는 중…' : '일련번호를 선택하세요'} />
                          </SelectTrigger>
                          <SelectContent>
                            {targets.map((t) => {
                              const mine = t.ownerId === user?.userId;
                              return (
                                <SelectItem
                                  key={t.nftId}
                                  value={String(t.nftId)}
                                  disabled={mine}
                                >
                                  #{t.serial}{mine ? ' (내 소유)' : ''}
                                </SelectItem>
                              );
                            })}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </RadioGroup>
              </div>
            </div>
          </Card>
        </section>

        {/* 2. 금액 */}
        <section className="space-y-2">
          <Label>오퍼 금액 (소보로)</Label>
          <div className='w-full rounded-md border-gradient'>
          <Input
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="예: 1000"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
          </div>

        </section>

        {/* 3. 만료 시간 */}
        <section className="space-y-2">
          <Label>오퍼 만료 시간</Label>
          <Select value={String(duration)} onValueChange={(v) => setDuration(Number(v) as OfferDuration)}>
            <SelectTrigger className='w-full border-gradient'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DURATIONS.map((d) => (
                <SelectItem key={d} value={String(d)}>
                  {d*24}시간
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </section>

        {/* 4. 안내 */}
        <section className="space-y-2">
          <Label>안내사항</Label>
          <div className="rounded-md border p-3 text-sm bg-muted space-y-1">
            <p>상대가 수락하면 거래가 바로 체결되며 거래는 선착순으로 이뤄집니다</p>
            <p>만료 전까지 오퍼/대시보드에서 취소 가능합니다</p>
          </div>
        </section>

        {/* actions */}
        <div className="mt-4 flex gap-7">
          <Button variant="outline" className="flex-1 btn" onClick={close} disabled={loading}>
            취소
          </Button>
          <Button className="flex-1 btn btn-holo-fill" onClick={onSubmit} disabled={submitDisabled || loading}>
            {loading ? '전송 중…' : '오퍼 보내기'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
