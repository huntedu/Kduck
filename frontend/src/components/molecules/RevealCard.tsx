// src/components/molecules/RevealCard.tsx
'use client';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Pack } from '@/types/packMarket';
import { dDayFromNow, formatKst } from '@/lib/time';
import SoboroIcon from '@/components/atoms/SoboroIcon';


// PackCard와 동일 레이아웃 + 리빌 시각(KST) + 비활성 버튼
export default function RevealCard({ pack }: { pack: Pack }) {
  const dday = dDayFromNow(pack.startsAt);
  const kst = formatKst(pack.startsAt);

  return (
    <Card className="group overflow-hidden p-0 gap-2 rounded-xl border-none card-holo-outline">
      {/* 상단 이미지 꽉 차게 */} {/* 이미지 클릭 시 상세 페이지로 이동 */}
      <Link href={`/pack/detail/${pack.packId}`}>
        <div className="relative z-0 w-full aspect-[2/3] rounded-t-[inherit] overflow-hidden">
          <img
            src={pack.coverImageUrl ?? '/placeholder.png'}
            alt={pack.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
      </Link>

      <CardContent className="px-5 pb-5 pt-1 space-y-3">
        <div className="text-base font-semibold leading-tight mb-2">{pack.title}</div>
        <div className="text-xs text-muted-foreground mb-4">{pack.providerName}</div>

        {/* 가격 */}
        <div className="flex items-baseline justify-between mb-2">
          <span className="text-sm text-muted-foreground">가격</span>
          {/* <span className="text-lg font-bold"> */}
            {/* {Number(pack.price).toLocaleString()}{" "} */}
              <SoboroIcon value={Number(pack.price).toLocaleString()} size={32} />
          {/* </span> */}
        </div>

        {/* 리빌 시각(KST) */}
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-muted-foreground">리빌 시각</span>
          <span className="text-sm font-medium">{kst}</span>
        </div>

        {/* 팩 미리보기 버튼 클릭 시 상세 페이지로 이동 */}
        <Link href={`/pack/detail/${pack.packId}`}>
          <Button 
            className="btn-holo-fill w-full cursor-pointer"
          >
            팩 미리보기
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
