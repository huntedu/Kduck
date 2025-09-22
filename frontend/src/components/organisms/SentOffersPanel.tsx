// src/components/organisms/SentOffersPanel.tsx
'use client';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getSentOffers, cancelOffer } from '@/api/dashboard';
import OfferConfirmDialog from '@/components/molecules/OfferConfirmDialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { isExpired, formatRemain, formatKst } from '@/lib/time';
import { Send } from 'lucide-react';


const fmtNum = (v: unknown) => new Intl.NumberFormat('ko-KR').format(Number(v));

export default function SentOffersPanel() {
  const qc = useQueryClient();
  const [actingId, setActingId] = useState<number | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['offers','sent'],
    queryFn: getSentOffers,
    staleTime: 15_000,
  });

  const mCancel = useMutation({
    mutationFn: cancelOffer,
    onError: (e: any) => toast.error(e?.response?.data?.message ?? '취소 실패'),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['offers','sent'] });
      qc.invalidateQueries({ queryKey: ['offers','received'] });
      toast.success('오퍼를 취소했습니다.');
    },
    onSettled: () => setActingId(null),
  });

  return (
    <div>
      <header className="flex gap-2 p-1">
        <Send />
        <h2 className="text-base font-semibold pb-2">보낸 오퍼</h2>
      </header>
      <section className="rounded-xl border-gradient bg-white/10 shadow-sm py-5">
        <div className="grid grid-cols-12 p-4 text-xs text-gray-500 dark:text-gray-100">
          <div className="col-span-3 text-center">오퍼 대상 카드</div>
          <div className="col-span-2 text-center">받은 상대</div>
          <div className="col-span-2 text-center">제안 가격 (소보로)</div>
          <div className="col-span-3 text-center">남은 시간</div>
          <div className="col-span-2 flex items-center justify-center">상태/응답</div>
        </div>

        <div className="max-h-[60vh] md:max-h-[520px] overflow-y-auto p-3">
          {isLoading && <div className="p-4 text-sm text-muted-foreground">로딩…</div>}
          {isError && <div className="p-4 text-sm text-destructive">불러오기 실패</div>}
          {!isLoading && !isError && (!data || data.length === 0) && (
            <div className="p-6 text-sm text-muted-foreground">보낸 오퍼가 없습니다.</div>
          )}

          {data && data.length > 0 && (
            <ul className="divide-y">
              {data.map((o) => {
                void tick;
                const rowActing = actingId === o.offerId;
                const expired = isExpired(o.expiredAt);
                const actionable = o.status === 'PENDING' && !expired;
                const disabled = rowActing || mCancel.isPending  // Sent

                const actionMsg =
                  o.status === 'ACCEPTED' ? '완료' :
                  o.status === 'REJECTED' ? '거절' :
                  o.status === 'CANCELED' ? '취소' :
                  (o.status === 'EXPIRED' || (o.status === 'PENDING' && expired)) ? '만료' :
                  '대기';

                return (
                  <li key={o.offerId} className="grid grid-cols-12 items-center gap-3 px-4 py-3" aria-busy={rowActing}>
                    {/* 카드 */}
                    <div className="col-span-3 flex min-w-0 items-center gap-3">
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-lg ring-1 ring-gray-200">
                        <Image src={o.imgUrl || '/placeholder.svg'} alt={o.cardTitle} fill sizes="48px" className="object-cover" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium">{o.cardTitle}</div>
                        <div className="truncate text-xs text-gray-400">#{o.serialNumber}</div>
                      </div>
                    </div>

                    {/* 상대 */}
                    <div className="col-span-2 truncate text-center text-sm">{o.userName}</div>

                    {/* 가격 */}
                    <div className="col-span-2 text-center text-sm font-semibold">{fmtNum(o.price)}</div>

                    {/* 남은 시간 */}
                    <div className="col-span-3 text-center">
                      {actionable ? (
                        <span className="inline-flex h-5 items-center text-[11px] text-gray-600 dark:text-gray-200">
                          {formatRemain(o.expiredAt)}
                        </span>
                      ) : (
                        <span
                          className="inline-flex h-5 items-center text-[11px] text-muted-foreground"
                          title={formatKst(o.expiredAt)}
                        >
                          --
                        </span>
                      )}
                    </div>

                    {/* 상태/응답 또는 취소 버튼 */}
                    <div className="col-span-2 flex items-center justify-center">
                      {actionable ? (
                        <OfferConfirmDialog
                          trigger={
                            <Button 
                              asChild 
                              size="sm" 
                              variant="ghost" 
                              disabled={disabled}
                            >
                              <button
                                type="button"
                                className={`btn btn-outline-glass border-gradient h-8 ${
                                  disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
                                }`}
                              >
                                취소
                              </button>
                            </Button>
                          }
                          variant="cancel"
                          disabled={disabled}
                          onConfirm={() => { if (disabled || !actionable) return; setActingId(o.offerId); mCancel.mutate(o.offerId); }}
                        />
                      ) : (
                        <span className="text-xs text-muted-foreground" aria-live="polite">{actionMsg}</span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
