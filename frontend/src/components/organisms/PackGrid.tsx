// src/components/organisms/PackGrid.tsx
'use client';
import { useMemo, useState } from 'react';
import { useMarketFilters } from '@/store/packMarketFilters';
import PackCard from '@/components/molecules/PackCard';
import type { PackGridProps } from '@/types/packMarket';

const PAGE_SIZE = 6; // ← 한 번에 표시/증가 개수

export default function PackGrid({ packs }: PackGridProps) {
  const { q, provider, sort, sale } = useMarketFilters();
  const [limit, setLimit] = useState(PAGE_SIZE);

  const filtered = useMemo(()=>{
    const qn = q.trim().toLowerCase();
    return packs
      .filter(p => p.title.toLowerCase().includes(qn) || p.providerName.toLowerCase().includes(qn))
      .filter(p => (provider ? p.providerName === provider : true))
      .filter(p => {
        if (sale === "all") return true;
        if (sale === "onsale") return p.status === "PUBLIC";
        if (sale === "soldout") return p.status === "SOLD_OUT";
        if (sale === 'ended') return p.status === 'ENDED';
        return true;
      })
      .sort((a, b) => {
        if (sort === "latest") return new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime();
        if (sort === "oldest") return new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime();
        if (sort === "price_desc") return b.price - a.price;
        if (sort === "price_asc") return a.price - b.price;
        return 0;
      });
  }, [packs, q, provider, sale, sort]);

  const visiblePacks = filtered.slice(0, limit);
  const remaining = Math.max(0, filtered.length - limit);

  return (
    <div className="space-y-8 mb-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visiblePacks.map(pack => (<PackCard key={pack.packId} pack={pack} />))}
      </div>
      {remaining > 0 && (
        <button 
          className="mx-auto block rounded-full px-4 py-2 text-sm btn-outline-glass cursor-pointer" 
          onClick={() => setLimit(v => v + PAGE_SIZE)}
        >
          {Math.min(remaining, PAGE_SIZE)}개 더보기
        </button>
      )}
    </div>
  );
}