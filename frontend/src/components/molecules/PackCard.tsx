// src/components/molecules/PackCard.tsx
'use client';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import SoboroIcon from '@/components/atoms/SoboroIcon';
import type { Pack } from '@/types/packMarket';
import { cn } from '@/lib/utils';
import { usePurchase } from '@/store/purchase';
import { useIsAuthenticated } from '@/store/auth';
import { motion, useReducedMotion } from 'framer-motion';


export default function PackCard({ pack }: { pack: Pack }) {
  // 안전범위 보정(0~slots)
  const quantity = Math.max(1, pack.quantity || 1);
  const currentQuantity = Math.max(0, Math.min(pack.currentQuantity ?? 0, quantity));
  const pct = Math.round((currentQuantity / quantity) * 100);

  const soldOut = pack.status === 'SOLD_OUT';
  const ended = pack.status === 'ENDED';
  const onSale = pack.status === 'PUBLIC';
  
  const { openWith } = usePurchase();
  const isAuthed = useIsAuthenticated();

  const onBuy = () => {
    // 로그인 가드
    if (!isAuthed) {
      window.alert("로그인이 필요합니다");  // toast로 변경 가능
      return;
    }

    // 로그인 시에만 모달 오픈
    openWith(pack);
  };

  const reduce = useReducedMotion();

  return (
    <motion.div
      className='will-change-transform'
      whileHover={reduce ? {} : { y: -2, scale: 1.015 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22, mass: 0.6 }}
    >
    <Card className="overflow-hidden p-0 gap-2 rounded-xl border-none card-holo-outline">
      {/* 상세로 이동: 이미지 클릭 */}
      <Link href={`/pack/detail/${pack.packId}`} className="group block" aria-label={`${pack.title} 상세로 이동`}>
        <div className="relative z-0 w-full aspect-[2/3] cursor-pointer rounded-t-[inherit] overflow-hidden">
          <img
            src={pack.coverImageUrl ?? '/placeholder.png'}
            alt={pack.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>      
      </Link>

      {/* 본문만 패딩 적용 */}      
      <CardContent className="px-5 pb-5 pt-0 space-y-3">
        <div className="text-base font-semibold leading-tight">{pack.title}</div>
        <div className="text-xs text-muted-foreground">{pack.providerName}</div>

        {/* 가격 */}
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-muted-foreground">가격</span>
          <SoboroIcon value={Number(pack.price).toLocaleString()} size={32} />
          {/* <span className="text-lg font-bold">
            {Number(pack.price).toLocaleString()} <span className="text-sm font-medium text-muted-foreground">소보로</span>
          </span> */}
        </div>

        {/* 남은 수량 + 진행 바 */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">남은 수량</span>
          <span className="text-base font-semibold">{currentQuantity} / {quantity}</span>
        </div>
        {/* Progress: 트랙/인디케이터 색 */}
        <Progress
          value={pct}
          className={cn(
            "h-2 rounded-full overflow-hidden",
            soldOut ? "bg-rose-100" : "bg-muted" // 끝. 자식 bg-* 제거
          )}
        />
        dark:text-gray-300
        {/* Button: 상태별 */}
        <Button
          onClick={onBuy}
          disabled={!onSale}
          className={cn(
            "btn w-full rounded-full cursor-pointer",
            soldOut
              ? "border-gradient cursor-not-allowed"
              : "btn-holo-fill"
          )}
          aria-disabled={!onSale}
        >
          {soldOut ? "품절" : ended ? "판매 종료" : "구매 가능"}
        </Button>
      </CardContent>
    </Card>
    </motion.div>

  );
}
