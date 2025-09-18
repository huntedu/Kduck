// src/components/molecules/PackCard.tsx
'use client';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import type { Pack } from '@/types/packMarket';
import { cn } from '@/lib/utils';
import { usePurchase } from '@/store/purchase';
import { motion, useReducedMotion } from 'framer-motion';


export default function PackCard({ pack }: { pack: Pack }) {
  // 안전범위 보정(0~slots)
  const slots = Math.max(1, pack.slots || 1);
  const remaining = Math.max(0, Math.min(pack.remaining ?? 0, slots));
  const pct = Math.round((remaining / slots) * 100);
  const soldOut = pack.status === 'SOLDOUT';
  const onSale = pack.status === 'ONSALE';
   const lowStock = onSale && remaining <= Math.max(1, Math.floor(slots * 0.1))
  const { openWith } = usePurchase();

  const onBuy = () => {
    // 항상 로그인된 것으로 가정 → 바로 구매 모달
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
      <Link href={`/pack/detail/${pack.id}`} className="group block" aria-label={`${pack.name} 상세로 이동`}>
        <div className="relative z-0 w-full aspect-[4/3] cursor-pointer rounded-t-[inherit] overflow-hidden">
          <Image
            src={pack.cover_image_url ?? '/placeholder.png'}
            alt={pack.name}
            fill
            className="object-cover"
            // sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
          />
        </div>      
      </Link>

      {/* 본문만 패딩 적용 */}      
      <CardContent className="px-5 pb-5 pt-0 space-y-3">
        <div className="text-base font-semibold leading-tight">{pack.name}</div>
        <div className="text-xs text-muted-foreground">{pack.provider_name}</div>

        {/* 가격 */}
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-muted-foreground">가격</span>
          <span className="text-lg font-bold">
            {Number(pack.price).toLocaleString()} <span className="text-sm font-medium text-muted-foreground">소보로</span>
          </span>
        </div>

        {/* 남은 수량 + 진행 바 */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">남은 수량</span>
          <span className="text-base font-semibold">{remaining} / {slots}</span>
        </div>
        {/* Progress: 트랙/인디케이터 색 */}
        <Progress
          value={pct}
          className={cn(
            "h-2 rounded-full overflow-hidden",
            soldOut ? "bg-rose-100" : "bg-muted" // 끝. 자식 bg-* 제거
          )}
        />
        
        {/* Button: 상태별 */}
        <Button
          onClick={onBuy}
          disabled={!onSale}
          className={cn(
            "btn w-full cursor-pointer",
            onSale && "btn-holo-fill",                    // 판매중: glass hologram
            onSale && (lowStock ? "animate-holo" : ""),                // 재고 낮음: 미세 반짝
            soldOut && "btn-soldout-glass cursor-not-allowed"  // 품절: 흰 엣지 glass
          )}
          aria-disabled={!onSale}
        >
          {soldOut ? "품절" : "구매 가능"}
        </Button>
      </CardContent>
    </Card>
    </motion.div>

  );
}
