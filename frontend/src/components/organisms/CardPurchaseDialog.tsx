// src/components/organisms/CardPurchaseDialog.tsx
'use client';
import Link from 'next/link';
import { useCardPurchase } from '@/store/cardPurchase';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Loader2, CreditCard, Clock } from 'lucide-react';
import Image from 'next/image';
import { getRemainingTime } from '@/utils/timeUtils';
import { useState, useEffect } from 'react';
import CardTradeProcessingOverlay from '@/components/organisms/CardTradeProcessingOverlay';


export default function CardPurchaseDialog() {

  const {
    open,
    listing,
    card,
    status,
    errorMessage,
    close,
    requestConfirm,
    cancelConfirm,
    executePurchase,
    resetStatus
  } = useCardPurchase();

  // 실시간 남은 시간 상태
  const [remainingTime, setRemainingTime] = useState('');

  useEffect(() => {
    if (!open || !listing) return;
    // 최초 계산
    setRemainingTime(getRemainingTime(listing.endsAt));
    // 1초마다 갱신
    const timer = setInterval(() => {
      setRemainingTime(getRemainingTime(listing.endsAt));
    }, 1000);
    return () => clearInterval(timer);
  }, [open, listing]);

  if (!open || !listing || !card) return null;

  const price = Number(listing.price) || 0;
  const fee = Math.floor(price * 0.01);
  const artistFee = Math.floor(fee / 2); // 예시
  const otherFee = fee - artistFee;
  const total = price + fee;

  return (
    <>
    {/* NFT 거래 overlay */}
    {status === 'processing' && <CardTradeProcessingOverlay />}

    <Dialog open={open} onOpenChange={(v) => !v && close()}>
      <DialogContent className="max-w-md">
        {/* [헤더] 구매 성공이 아닐 때만 보여주기 */}
        {status !== 'success' && (
          <DialogHeader className="text-center space-y-1 sm:text-center">
            <DialogTitle className="text-2xl font-bold">카드 구매하기</DialogTitle>
            <DialogDescription>카드 소유자와 거래하기</DialogDescription>
          </DialogHeader>
        )}

        {/* {status === 'processing' && (
          <div className="text-center py-20 text-lg font-medium">
            NFT 소유권을 이전하는 중입니다. 곧 구매가 완료됩니다.
          </div>
        )} */}

        {status !== 'success' && status !== 'processing' && (
          <>
            <div className="rounded-xl p-4 flex gap-4 items-center mb-6 kpi-glow">
              {/* 카드 썸네일 */}
              <div className="relative w-20 h-28 rounded-xl bg-muted flex items-center justify-center overflow-hidden">
                <Image src={card.imgUrl ?? '/placeholder.png'} alt={card.title} fill className="object-cover" />
              </div>
              <div className="flex-1 min-w-0 flex flex-col gap-2">
                {/* 카드 정보 */}
                <div className="flex items-center gap-2 font-semibold">
                  <CreditCard className="w-5 h-5 text-gray-400" />
                  {card.title} <span className="text-gray-400 dark:text-gray-200">#{listing.nftSerialNumber}</span>
                </div>
                {/* 판매 종료까지 남은 시간 */}
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Clock className="w-4 h-4" />
                  판매 종료까지 {remainingTime}
                </div>
                {/* 판매자 정보 */}
                <div className="flex items-center gap-2 mt-2">
                  <Link href={`/profile/${listing.sellerId}`}>
                    <div className="relative w-11 h-11 rounded-full overflow-hidden">
                      <Image 
                        src={listing.profileImageUrl || '/brand/kduck-soboro-v1.svg'} 
                        alt={listing.userName} 
                        fill 
                        className="object-cover" 
                      />
                    </div>
                  </Link>
                  <Link href={`/profile/${listing.sellerId}`}>
                    <span className="text-sm">{listing.userName}</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* 금액/수수료 */}
            <div className="mb-2">
              <div className="flex justify-between text-base font-semibold">
                <span>판매가</span>
                <span>{price.toLocaleString()} 소보로</span>
              </div>
              <div className="flex justify-between text-sm text-gray-500">
                <span>전체 수수료(1%) 중 아티스트 이익</span>
                <span>{artistFee.toLocaleString()} 소보로</span>
              </div>
              <div className="flex justify-between text-sm text-gray-500">
                <span>그 외 수수료</span>
                <span>{otherFee.toLocaleString()} 소보로</span>
              </div>
              <div className="my-4 border-t" />
              <div className="flex justify-between text-lg font-bold">
                <span>총 결제 금액</span>
                <span>{total.toLocaleString()} 소보로</span>
              </div>
            </div>

            {/* 구매 버튼 */}
             {status === 'confirm' ? (
               <div className="flex gap-2">
                 <div className="flex-1">
                   <Button className="w-full rounded-full" variant="outline" onClick={cancelConfirm}>
                     취소
                   </Button>
                 </div>
                 <div className="flex-1">
                   <Button className="w-full btn-holo-fill kpi-glow" onClick={executePurchase}>
                     결제 확정
                   </Button>
                 </div>
               </div>
             ) : (
              <Button className="w-full btn-holo-fill kpi-glow cursor-pointer" onClick={() => {
                requestConfirm();
              }}>
                구매
              </Button>
            )}
          </>
        )}

        {status === 'success' && (
          <div className="space-y-7 text-center">
            <p className="text-lg font-semibold">구매가 완료되었습니다.</p>
            <div className="grid grid-cols-2 gap-9 max-w-[290px] mx-auto">
              <Button onClick={() => {
                resetStatus();
                close();
                // 마이페이지 이동
                window.location.href = '/profile/my';
              }}
                className="btn-holo-fill cursor-pointer"
              >
                마이페이지로 이동
              </Button>
              <Button variant="outline" onClick={() => {
                resetStatus();
                close();
                window.location.reload();
              }}
                className ="btn cursor-pointer"
              >
                창 닫기
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>    
    </>
  );
}
