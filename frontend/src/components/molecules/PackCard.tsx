// src/components/molecules/PackCard.tsx
'use client';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import type { Pack } from '@/types/packMarket';
import { cn } from '@/lib/utils';


export default function PackCard({ pack }: { pack: Pack }) {
  // 안전범위 보정(0~slots)
  const slots = Math.max(1, pack.slots || 1);
  const remaining = Math.max(0, Math.min(pack.remaining ?? 0, slots));
  const pct = Math.round((remaining / slots) * 100);
  const soldOut = pack.status === 'SOLDOUT';
  const onSale = pack.status === 'ONSALE';

  const onBuy = () => {
    const authed = document.cookie.split('; ').some(v => v.startsWith('session='));
    if (!authed) { window.location.href = '/login?next=/first-market'; return; }
    // TODO: 구매 Dialog 오픈
  };

  return (
    <Card className="overflow-hidden p-0 gap-2">
      {/* 상세로 이동: 이미지 클릭 */}
      <Link href={`/pack/detail/${pack.id}`} className="group block" aria-label={`${pack.name} 상세로 이동`}>
        <div className="relative w-full aspect-[4/3] cursor-pointer">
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
      <CardContent className="px-3 pb-3 pt-0 space-y-3">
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
        <Progress
          value={pct}
          className={cn(
            // 트랙 색
            soldOut ? 'bg-rose-100' : 'bg-muted',
            // 인디케이터 색 (shadcn Progress는 자식 div에 배경색이 들어감)
            soldOut ? '[&>div]:bg-rose-300' : '[&>div]:bg-black'
          )}
        />

        <Button
          className={cn(
            'w-full',
            onSale && 'bg-black text-white hover:bg-black/90',
            soldOut && 'border-rose-300 bg-rose-100 text-rose-700 hover:bg-rose-100'
          )}
          variant={soldOut ? 'outline' : 'default'}
          disabled={!onSale}
          onClick={onBuy}
        >
          {soldOut ? '품절' : '구매 가능'}
        </Button>
      </CardContent>
    </Card>
  );
}
