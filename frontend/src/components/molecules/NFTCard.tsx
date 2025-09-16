// src/components/molecules/NFTCard.tsx
'use client'
import Link from 'next/link'
import Image from 'next/image'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { MarketNFT } from '@/types/nftMarket'


export default function NFTCard({ nft }: { nft: MarketNFT }) {
  const total = Math.max(1, nft.total_supply ?? 1)
  const listed = Math.max(0, Math.min(nft.listed_count ?? 0, total))
  const pct = Math.round((listed / total) * 100)

  return (
    <Card className="overflow-hidden p-0 rounded-xl border-none card-holo-outline">
      <Link href={`/nft/detail/${nft.id}`} className="group block" aria-label={`${nft.title} 상세로 이동`}>
        <div className="relative w-full aspect-[4/3] rounded-t-[inherit] overflow-hidden">
          <Image src={nft.thumbnail_url ?? '/placeholder.png'} alt={nft.title} fill className="object-cover" />
        </div>
      </Link>

      <CardContent className="px-5 pb-5 pt-0 space-y-3">
        <div className="text-base font-semibold leading-tight">{nft.title}</div>
        <div className="text-xs text-muted-foreground">
          {nft.artist_name ?? '아티스트 미정'} · {nft.author_name ?? '발행사 미정'}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">판매 중</span>
          <span className="text-base font-semibold">{listed} / {total}</span>
        </div>

        <Progress value={pct} className={cn('h-2 rounded-full overflow-hidden bg-muted')} />

        {/* PackCard와 동일: 외곽선 버튼 */}
        <Button asChild className="w-full btn-outline-glass">
          <Link href={`/nft/detail/${nft.id}`}>상세보기</Link>
        </Button>
      </CardContent>
    </Card>
  )
}
