// src/components/organisms/ReceivedOffersPanel.tsx
'use client';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getReceivedOffers, acceptOffer, rejectOffer } from '@/api/dashboard';
import OfferConfirmDialog from '@/components/molecules/OfferConfirmDialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { isExpired, formatRemain, formatKst } from '@/lib/time';
import { Mailbox } from 'lucide-react';
import dynamic from 'next/dynamic';


const TradeOverlay = dynamic(
  () => import('@/components/organisms/CardTradeProcessingOverlay'),
  { ssr: false }   
)

const fmtNum = (v: unknown) => new Intl.NumberFormat('ko-KR').format(Number.parseFloat(String(v)));

export default function ReceivedOffersPanel() {
  const qc = useQueryClient();
  const [actingId, setActingId] = useState<number | null>(null);
  const [tick, setTick] = useState(0);               // 매초 리렌더용

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['offers', 'received'],
    queryFn: getReceivedOffers,
    staleTime: 15_000,
  });

  const mAccept = useMutation({
    mutationFn: acceptOffer,
    onError: (e: any) => toast.error(e?.response?.data?.message ?? '수락 실패'),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['offers', 'received'] });
      qc.invalidateQueries({ queryKey: ['offers', 'sent'] });
      toast.success('오퍼를 수락했습니다.');
    },
    onSettled: () => setActingId(null),
  });

  const mReject = useMutation({
    mutationFn: rejectOffer,
    onError: (e: any) => toast.error(e?.response?.data?.message ?? '거절 실패'),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['offers', 'received'] });
      qc.invalidateQueries({ queryKey: ['offers', 'sent'] });
      toast.success('오퍼를 거절했습니다.');
    },
    onSettled: () => setActingId(null),
  });

  // 오버레이 표시 조건
  const overlayOpen = mAccept.isPending && actingId !== null;

  return (
    <div>
      <header className="flex gap-2 p-1">
        <Mailbox />
        <h2 className="text-base font-semibold pb-2">받은 오퍼</h2>
      </header>
      <section className="rounded-xl border-gradient bg-white/10 shadow-sm py-5">
        {/* 5열 헤더: 카드정보 / 보낸 유저 / 가격 / 남은시간 / 버튼 */}
        <div className="grid grid-cols-12 p-4 text-xs text-gray-500 dark:text-gray-100">
          <div className="col-span-3 text-center">오퍼 대상 카드</div>
          <div className="col-span-2 text-center">보낸 상대</div>
          <div className="col-span-2 text-center">제안 가격 (소보로)</div>
          <div className="col-span-3 text-center">남은 시간</div>
          <div className="col-span-2 flex items-center justify-center">상태/응답</div>
        </div>

        <div className="max-h-[60vh] md:max-h-[520px] overflow-y-auto p-3">
          {isLoading && <div className="p-4 text-sm text-muted-foreground">로딩…</div>}
          {isError && <div className="p-4 text-sm text-destructive">불러오기 실패</div>}
          {!isLoading && !isError && (!data || data.length === 0) && (
            <div className="p-6 text-sm text-muted-foreground">받은 오퍼가 없습니다.</div>
          )}

          {data && data.length > 0 && (
            <ul className="divide-y">
              {data.map((o) => {
                void tick;                                   // 카운트다운 강제 리렌더 힌트
                const rowActing = actingId === o.offerId;
                const expired = isExpired(o.expiredAt);
                const actionable = o.status === 'PENDING' && !expired;   // 오퍼 상태
                const disabled = rowActing || mAccept.isPending || mReject.isPending;

                const actionMsg =
                  o.status === 'ACCEPTED' ? '수락' :
                  o.status === 'REJECTED' ? '거절' :
                  o.status === 'CANCELED' ? '취소' :
                  (o.status === 'EXPIRED' || (o.status === 'PENDING' && expired)) ? '만료' :
                  '대기';

                return (
                  <li
                    key={o.offerId}
                    className="grid grid-cols-12 items-center gap-3 px-4 py-3"
                    aria-busy={rowActing}
                  >
                    {/* 카드 정보 */}
                    <div className="col-span-3 flex min-w-0 items-center gap-3">
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-lg ring-1 ring-gray-200">
                        <Image
                          src={o.imgUrl || '/placeholder.svg'}
                          alt={o.cardTitle}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium">{o.cardTitle}</div>
                        <div className="truncate text-xs text-gray-400">#{o.serialNumber}</div>
                      </div>
                    </div>

                    {/* 보낸 유저 */}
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

                    {/* 액션 */}
                    <div className="col-span-2 flex items-center justify-center gap-1">
                        {actionable ? (
                          <>
                          {/* 거절: 파스텔 아웃라인 */}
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
                                  className={`btn btn-outline-glass border-gradient ${
                                    disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
                                  }`}
                                >
                                  거절
                                </button>
                              </Button>
                            }
                            variant="reject"
                            onConfirm={() => { if (disabled) return; setActingId(o.offerId); mReject.mutate(o.offerId); }}
                            disabled={disabled}
                          />
                          {/* 수락: holo-fill */}
                          <OfferConfirmDialog
                            trigger={
                              <Button
                                asChild
                                size="sm"
                                variant="ghost"
                                disabled={disabled}
                                className={disabled ? "pointer-events-none opacity-60" : ""}
                              >
                                <button
                                  type="button"
                                  className={`btn-holo-fill ${
                                    disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
                                  }`}
                                >
                                  수락
                                </button>
                              </Button>
                            }
                            variant="accept"
                            onConfirm={() => { if (disabled) return; setActingId(o.offerId); mAccept.mutate(o.offerId); }}
                            disabled={disabled}
                          />
                          </>
                        ) : (
                          <span className="text-xs text-gray-600 dark:text-gray-200" aria-live="polite">{actionMsg}</span>
                        )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* 오퍼 수락 처리 중 오버레이 */}
        {overlayOpen ? <TradeOverlay /> : null}
      </section>
    </div>

  );
}
