// src/components/molecules/RevealCard.tsx
'use client';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Pack } from '@/types/packMarket';
import { dDayFromNow, formatKst } from '@/lib/time';


// PackCard와 동일 레이아웃 + 리빌 시각(KST) + 비활성 버튼
export default function RevealCard({ pack }: { pack: Pack }) {
  const dday = dDayFromNow(pack.starts_at);
  const kst = formatKst(pack.starts_at);

  return (
    <Card className="group overflow-hidden p-0 gap-2 rounded-xl border-none card-holo-outline">
      {/* 상단 이미지 꽉 차게 */}
      <div className="relative z-0 w-full aspect-[4/3] rounded-t-[inherit] overflow-hidden">
        <Image
          src={pack.cover_image_url ?? '/placeholder.png'}
          alt={pack.title}
          fill
          className="object-cover"
          sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
        />
      </div>

      <CardContent className="px-5 pb-5 pt-0 space-y-3">
        <div className="text-base font-semibold leading-tight">{pack.title}</div>
        <div className="text-xs text-muted-foreground">{pack.providerName}</div>

        {/* 가격 */}
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-muted-foreground">가격</span>
          <span className="text-lg font-bold">
            {Number(pack.price).toLocaleString()}{" "}
            <span className="text-sm font-medium text-muted-foreground">소보로</span>
          </span>
        </div>

        {/* 리빌 시각(KST) */}
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-muted-foreground">리빌 시각</span>
          <span className="text-sm font-medium">{kst}</span>
        </div>

        {/* 알림 버튼: 현재는 비활성 */}
        <Button
          disabled
          className="btn btn-outline-glass w-full disabled:pointer-events-none disabled:opacity-100"
        >
          {dday} 남은시간 or 알림받기
        </Button>
      </CardContent>
    </Card>
  );
}
