// src/components/organisms/NFTGrid.tsx
'use client'
import { useMemo, useState } from 'react'
import { useNFTs } from '@/queries/nfts'                  // 데이터 훅
import { useNFTFilters } from '@/store/nftMarketFilters'  // 필터 훅
import NFTCard from '@/components/molecules/NFTCard'
import type { MarketNFT } from '@/types/nftMarket'

const PAGE_SIZE = 6

export default function NFTGrid() {
  const { data = [], isLoading } = useNFTs()
  const { q, sort } = useNFTFilters()
  const [limit, setLimit] = useState(PAGE_SIZE)

  const filtered: MarketNFT[] = useMemo(() => {
    const qn = q.trim().toLowerCase()
    const rows = data
      .filter(n => (n.listed_count ?? 0) > 0)
      .filter(n => !qn
        ? true
        : `${n.title} ${n.artist_name ?? ''} ${n.author_name ?? ''}`.toLowerCase().includes(qn)
      )

    rows.sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at)); // 최신순 기본
    return rows
  }, [data, q, sort])

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: PAGE_SIZE }).map((_, i) => (
          <div key={i} className="h-80 rounded-xl border animate-pulse bg-muted/40" />
        ))}
      </div>
    )
  }

  const remaining = Math.max(0, filtered.length - limit)

  return (
    <div className="space-y-8 mb-4">
      {filtered.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground">판매 중인 NFT가 없습니다.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
