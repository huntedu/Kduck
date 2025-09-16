// src/components/organisms/NFTMarketFilterBar.tsx
'use client'

import { useEffect, useState } from 'react'
import { useNFTFilters } from '@/store/nftMarketFilters'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Search, X } from 'lucide-react'

export default function NFTMarketFilterBar() {
  const { q, setQ, reset } = useNFTFilters()
  const [localQ, setLocalQ] = useState(q)

  // 가벼운 디바운스
  useEffect(() => {
    const t = setTimeout(() => setQ(localQ), 200)
    return () => clearTimeout(t)
  }, [localQ, setQ])

  return (
    <div className="flex w-full items-center gap-3">
      {/* 검색 */}
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={localQ}
          onChange={(e) => setLocalQ(e.target.value)}
          placeholder="NFT, 아티스트 검색"
          className="pl-9"
          aria-label="검색"
        />
        {localQ && (
          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:bg-muted/40"
            onClick={() => setLocalQ('')}
            aria-label="검색어 지우기"
            title="지우기"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* 초기화 */}
      <Button
        variant="outline"
        className="whitespace-nowrap"
        onClick={() => { setLocalQ(''); reset() }}
      >
        초기화
      </Button>
    </div>
  )
}
