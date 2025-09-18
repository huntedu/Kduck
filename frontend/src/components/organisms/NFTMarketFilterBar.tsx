// src/components/organisms/NFTMarketFilterBar.tsx
'use client'
import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getAllCardsClient } from '@/api/card'
import { useNFTFilters } from '@/store/nftMarketFilters'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Search, X } from 'lucide-react'


export default function NFTMarketFilterBar() {
  const { data: cards = [] } = useQuery({ queryKey: ['cards'], queryFn: getAllCardsClient })
  const { q, setQ, author, setAuthor, reset } = useNFTFilters()
  const [localQ, setLocalQ] = useState(q)

  // 엔터사 목록(발행사명)
  const authors = useMemo(() => {
    const s = new Set<string>()
    for (const n of cards) if (n.authorName) s.add(n.authorName.trim())
    return Array.from(s).sort((a, b) => a.localeCompare(b, 'ko'))
  }, [cards])

  // 디바운스
  useEffect(() => {
    const t = setTimeout(() => setQ(localQ), 200)
    return () => clearTimeout(t)
  }, [localQ, setQ])

  return (
    <div className="rounded-xl border-gradient p-3 sm:p-4">
      <div className="grid grid-cols-1 gap-2 sm:[grid-template-columns:5fr_3fr_auto]">
        {/* 검색 */}
        <div className="relative">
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

        {/* 엔터사 셀렉트 */}
        <div>
          <Select
            value={author ?? 'all'}
            onValueChange={(v) => setAuthor(v === 'all' ? null : v)}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="엔터사 전체" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">엔터사 전체</SelectItem>
              {authors.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* 초기화 */}
        <div className="sm:justify-self-end">
          <Button
            variant="outline"
            onClick={() => {
              setLocalQ('')
              reset()
            }}
            className="w-full sm:w-auto"
          >
            초기화
          </Button>
        </div>
      </div>
    </div>
  )
}
