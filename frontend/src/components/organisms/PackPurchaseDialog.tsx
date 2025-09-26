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


const FEE_RATE = 0.01;

export default function PackPurchaseDialog() {
  const { open, pack, qty, status, close, inc, dec, askConfirm } = usePurchase();
  if (!pack) return null;

  const price = Number(pack.price) || 0;
  const items = price * qty;
  const fee = Math.floor(items * FEE_RATE);
  const total = items + fee;
  const processing = status === 'processing';

  return (
    <>
    <Dialog open={open} onOpenChange={(v) => !v && close()}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-center space-y-1 sm:text-center">
          <DialogTitle className="text-2xl">구매 모달</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            카드팩을 구매해 랜덤으로 카드 획득하기
          </DialogDescription>
        </DialogHeader>

        {/* 상품 블록: hover 시 손가락, 클릭 시 상세 이동 */}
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
                <span className="ml-auto text-xs rounded-full border px-2 py-0.5">{pack.currentQuantity}개 남음</span>
              </div>
            </TooltipTrigger>
            {/* z-index를 Dialog(z-50)보다 높임 */}
            <TooltipContent className="z-[60]" side="top">
              클릭하면 상세 페이지로 이동
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {/* 수량 */}
        <div className="space-y-2">
          <span className="text-sm">구매 수량</span>
          <QuantityStepper value={qty} onDec={dec} onInc={() => inc(pack.orderLimit)} disabled={processing} />
        </div>

        {/* 금액 */}
        <div className="space-y-1">
          <div className="flex justify-between text-sm">
            <span>팩 가격 × {qty}</span><span>{items.toLocaleString()} 소보로</span>
          </div>
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>플랫폼 수수료 ({FEE_RATE})</span><span>{fee.toLocaleString()} 소보로</span>
          </div>
          {/* 구분선 */}
          <div className="my-4 border-t" />
          <div className="mt-2 flex justify-between font-semibold">
            <span>총 결제 금액</span><span>{total.toLocaleString()} 소보로</span>
          </div>
        </div>

        <Button 
          className="w-full btn-holo-fill kpi-glow cursor-pointer" 
          disabled={processing} 
          onClick={askConfirm}
        >
          {processing ? <span className="inline-flex items-center gap-2"><Loader2 className="size-4 animate-spin" />구매 처리 중</span> : '구매'}
        </Button>
      </DialogContent>
    </Dialog>    
    {processing && <BlockchainProcessingOverlay />}  {/* ← 여기 */}
    </>
  );
}
