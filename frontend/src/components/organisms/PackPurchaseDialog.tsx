// src/components/organisms/PackPurchaseDialog.tsx
'use client';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { usePurchase } from '@/store/purchase';
import QuantityStepper from '@/components/molecules/QuantityStepper';
import { Loader2 } from 'lucide-react';
import BlockchainProcessingOverlay from './BlockchainProcessingOverlay';
import { useEffect, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { prefetchPackCount, usePackCount } from '@/hooks/usePackCount';
import { toast } from 'sonner';


const FEE_RATE = 0.01;
type LimitReason = 'OUT_OF_STOCK'|'OVER_TOTAL_LIMIT'|'OVER_ONCE_LIMIT'|'PACK_UPCOMING'|'PACK_ENDED'|null;

export default function PackPurchaseDialog() {
  const { open, pack, qty, status, close, inc, dec, askConfirm } = usePurchase();
  const processing = status === 'processing';

  // ✅ 훅은 항상 동일 순서로 호출
  const qc = useQueryClient(); 
  const packId = pack?.packId;                                         
  useEffect(() => {                                                    
    if (open && packId) prefetchPackCount(qc, { packId } as any);      
  }, [open, packId, qc]);                                              
  const { data: count, isLoading } = usePackCount(packId);             

  // 팩 확인 후 계산
  const { stockLeft, walletLeft, onceLimit, effectiveMax, reason } = useMemo(() => {  
    const quantity = Math.max(1, Number(pack?.quantity ?? 1));                         
    const current = Math.max(0, Math.min(Number(pack?.currentQuantity ?? 0), quantity)); 
    const stockLeft = current;                                                         
    const onceLimit = pack?.orderLimit ?? Number.POSITIVE_INFINITY;                    
    const walletLeft = count ? count.remainingCount : 0;                               
    const max = Math.min(stockLeft, walletLeft, onceLimit);                            
    let reason: LimitReason = null;                                                    
    if (max <= 0) {                                                                    
      if (stockLeft <= 0) reason = 'OUT_OF_STOCK';                                     
      else if (walletLeft <= 0) reason = 'OVER_TOTAL_LIMIT';                           
      else if ((pack?.orderLimit ?? 0) <= 0) reason = 'OVER_ONCE_LIMIT';               
    }                                                                                  
    return { stockLeft, walletLeft, onceLimit, effectiveMax: Math.max(0, max), reason }; 
  }, [pack?.quantity, pack?.currentQuantity, pack?.orderLimit, count]);                

  if (!pack) return null;                                                               

  const price = Number(pack.price) || 0;                                               
  const items = price * qty;                                                           
  const fee = Math.floor(items * FEE_RATE);                                            
  const total = items + fee;                                                           

  const onClamp = (dir: 'inc' | 'dec', at: number) => {
    if (dir === 'inc') toast.info(at > 0 ? `더 이상 늘릴 수 없습니다. 남은 구매 가능 수량 ${at}개` : '지금은 수량을 늘릴 수 없습니다');
    else toast.info('최소 1개부터 구매 가능합니다');
  };

  const purchaseDisabled = processing || isLoading || effectiveMax <= 0 || qty > effectiveMax;

  return (
    <>
      <Dialog open={open} onOpenChange={(v) => !v && close()}>
        <DialogContent className="max-w-md">
          <DialogHeader className="text-center space-y-1 sm:text-center">
            <DialogTitle className="text-2xl">카드팩 구매</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              카드팩을 구매해 랜덤으로 카드 획득하기
            </DialogDescription>
          </DialogHeader>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div
                  role="button"
                  onClick={() => location.assign(`/pack/detail/${pack.packId}`)}
                  className="flex items-center gap-3 kpi-glow p-3 hover:bg-accent cursor-pointer"
                >
                  <div className="relative h-16 w-16 overflow-hidden rounded-md bg-muted">
                    <Image src={pack.coverImageUrl ?? '/placeholder.png'} alt={pack.title} fill className="object-cover" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate font-medium">{pack.title}</div>
                    <div className="text-xs text-muted-foreground">{pack.providerName}(Seller)</div>
                  </div>
                  <span className="ml-auto text-xs rounded-full border px-2 py-0.5 word-break">
                    남은 구매 횟수 {isLoading ? '—' : walletLeft} / 재고 {stockLeft} 
                  </span>
                </div>
              </TooltipTrigger>
              <TooltipContent className="z-[60]" side="top">
                클릭하면 상세 페이지로 이동
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <div className="space-y-2">
            <span className="text-sm">구매 수량</span>
            <QuantityStepper
              value={qty}
              onDec={dec}
              onInc={() => inc(effectiveMax || 1)}
              disabled={processing}
              min={1}
              max={effectiveMax}                                                   
              reason={reason}
              loading={isLoading}
              onClamp={onClamp}
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span>팩 가격 × {qty}</span><span>{items.toLocaleString()} 소보로</span>
            </div>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>플랫폼 수수료 ({FEE_RATE})</span><span>{fee.toLocaleString()} 소보로</span>
            </div>
            <div className="my-4 border-t" />
            <div className="mt-2 flex justify-between font-semibold">
              <span>총 결제 금액</span><span>{total.toLocaleString()} 소보로</span>
            </div>
          </div>

          <Button
            className="w-full btn-holo-fill kpi-glow cursor-pointer"
            disabled={purchaseDisabled}
            onClick={askConfirm}
          >
            {processing ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="size-4 animate-spin" />구매 처리 중
              </span>
            ) : '구매'}
          </Button>
        </DialogContent>
      </Dialog>
      {processing && <BlockchainProcessingOverlay />}
    </>
  );
}
