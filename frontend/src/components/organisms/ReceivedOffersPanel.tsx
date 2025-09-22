// src/components/organisms/ReceivedOffersPanel.tsx
"use client";
import { useQuery } from '@tanstack/react-query';
import { getReceivedOffers } from '@/api/dashboard';


export default function ReceivedOffersPanel() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['offers','received'],
    queryFn: getReceivedOffers,
    staleTime: 15_000,
  });

  return (
    <section className="rounded-lg border">
      <header className="flex items-center justify-between p-4">
        <h2 className="text-base font-semibold">받은 오퍼</h2>
      </header>

      <div className="max-h-[60vh] md:max-h-[520px] overflow-y-auto">
        {isLoading && <div className="p-4 text-sm text-muted-foreground">로딩…</div>}
        {isError && <div className="p-4 text-sm text-destructive">불러오기 실패</div>}
        {!isLoading && !isError && (!data || data.length === 0) && (
          <div className="p-4 text-sm text-muted-foreground">받은 오퍼가 없습니다.</div>
        )}
        {!isLoading && !isError && data && data.length > 0 && (
          <ul className="divide-y">
            {data.map(o => (
              <li key={o.offerId} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">{o.cardTitle}</div>
                  <div className="text-xs text-muted-foreground">#{o.serialNumber} · {o.userName}</div>
                </div>
                <div className="text-sm font-semibold">{Number(o.price).toLocaleString()} 소보로</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}