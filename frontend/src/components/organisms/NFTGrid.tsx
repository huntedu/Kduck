// src/components/organisms/NFTGrid.tsx
'use client'
import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getPublicCards } from '@/api/card'
import { useNFTFilters } from '@/store/nftMarketFilters'  // 필터 훅
import NFTCard from '@/components/molecules/NFTCard'
import type { MarketCard } from '@/types/nftMarket'


const PAGE_SIZE = 6

export default function NFTGrid() {
  const { data: cards = [], isLoading } = useQuery({ queryKey: ['cards'], queryFn: getPublicCards })
  const { q, author } = useNFTFilters()
  const [limit, setLimit] = useState(PAGE_SIZE)

  const filtered: MarketCard[] = useMemo(() => {
    const qn = q.trim().toLowerCase()
    const rows = cards
      .filter(n => (author ? n.authorName === author : true))
      .filter(n =>
        !qn
          ? true
          : [
              n.title,
              n.description ?? '',
              n.packName ?? '',
              n.idolName ?? '',
              n.authorName ?? '',
            ].join(' ').toLowerCase().includes(qn))
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)) // 최신순 고정
    return rows
  }, [cards, q, author])

  if (isLoading) {
    return <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: PAGE_SIZE }).map((_, i) => <div key={i} className="h-80 rounded-xl border animate-pulse bg-muted/40" />)}
    </div>
  }

  const remaining = Math.max(0, filtered.length - limit)

  return (
    <div className="space-y-8 mb-4">
      {filtered.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground">조건에 맞는 NFT가 없습니다.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.slice(0, limit).map(n => <NFTCard key={n.id} nft={n} />)}
          </div>
          {remaining > 0 && (
            <button
              className="mx-auto block rounded-full px-4 py-2 text-sm btn-outline-glass"
              onClick={() => setLimit(v => v + PAGE_SIZE)}
              aria-label="더보기"
            >
              {Math.min(remaining, PAGE_SIZE)}개 더보기
            </button>
          )}
        </>
      )}
    </div>
  )
}
