// src/components/organisms/PackGrid.tsx
'use client';
import { useMemo, useState } from 'react';
import { usePacks } from '@/queries/packs';
import { useMarketFilters } from '@/store/packMarketFilters';
import PackCard from '@/components/molecules/PackCard';


const PAGE_SIZE = 6; // ← 한 번에 표시/증가 개수

// 목록 → 로컬 필터/정렬 → 카드 그리드
export default function PackGrid() {
  const { data = [], isLoading } = usePacks();
  const { q, provider, sort, sale } = useMarketFilters();
  const [limit, setLimit] = useState(PAGE_SIZE);

  // 입력이 바뀔 때만 재계산
  const filtered = useMemo(()=>{
    const qn = q.trim().toLowerCase();
    let rows = data
      .filter(p => p.status !== 'SCHEDULED') // 예정 제외
      .filter(p => {
        const txt = `${p.name} ${p.provider_name}`.toLowerCase();
        const mQ = qn ? txt.includes(qn) : true;
        const mP = provider ? p.provider_name === provider : true;
        const mS = sale==='all' ? true : sale==='onsale' ? p.status==='ONSALE' : p.status==='SOLDOUT';
        return mQ && mP && mS;
     });
    rows.sort((a,b)=>{
      if (sort==='latest') return +new Date(b.created_at) - +new Date(a.created_at);
      if (sort==='price_desc') return Number(b.price) - Number(a.price);
      return Number(a.price) - Number(b.price);
    });
    return rows;
  }, [data, q, provider, sort, sale]);

  if (isLoading) return <div className="text-sm text-muted-foreground">로딩중…</div>;

  const remaining = Math.max(0, filtered.length - limit);

  return (
    <div className="space-y-8 mb-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.slice(0, limit).map(p => <PackCard key={p.id} pack={p} />)}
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