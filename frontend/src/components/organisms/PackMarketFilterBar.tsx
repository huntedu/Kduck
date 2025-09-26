// src/components/organisms/PackMarketFilterBar.tsx
'use client';
import { useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { useMarketFilters } from '@/store/packMarketFilters';
import { PackMarketFilterBarProps } from '@/types/packMarket';


// 반응형 그리드로 균형 배치, Select는 빈 문자열 금지 → 'all' 센티넬 사용
export default function PackMarketFilterBar({ packs }: PackMarketFilterBarProps) {
  const { q, provider, sort, sale, setQ, setProvider, setSort, setSale, reset } = useMarketFilters();

  // 고유 엔터사 목록 동적 생성
  const providers = useMemo(() => {
    const set = new Set<string>();
    for (const p of packs) {
      if (p.providerName) set.add(p.providerName.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'ko'));
  }, [packs]);

  return (
    <div className="panel-holo-outline panel-glass p-3 sm:p-4">
      <div className="grid grid-cols-1 gap-2 sm:[grid-template-columns:5fr_3fr_2fr_2fr_auto]">
        <div>
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="팩, 아티스트 이름 검색"
            className="w-full"
          />
        </div>
        
        <div>
          <Select value={provider ?? 'all'} onValueChange={(v)=>setProvider(v === 'all' ? null : v)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="엔터사 전체" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">엔터사 전체</SelectItem>
              {providers.map((name) => (
                <SelectItem key={name} value={name}>{name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Select value={sort} onValueChange={(v) => setSort(v as any)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="정렬" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="latest">최신순</SelectItem>
              <SelectItem value="oldest">오래된순</SelectItem>
              <SelectItem value="price_desc">가격높은순</SelectItem>
              <SelectItem value="price_asc">가격낮은순</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Select value={sale} onValueChange={(v) => setSale(v as any)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="판매상태" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">전체</SelectItem>
              <SelectItem value="onsale">판매중</SelectItem>
              <SelectItem value="soldout">품절</SelectItem>
              <SelectItem value="ended">판매종료</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="sm:justify-self-end">
          <Button variant="outline" onClick={reset} className="w-full sm:w-auto">초기화</Button>
        </div>
      </div>
    </div>
  );
}
