// src/components/organisms/CardTradeProcessingOverlay.tsx
'use client';
import * as React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Loader2, Link as ChainIcon, UserStar, UserPen } from 'lucide-react';
import { useBackBlock } from '@/hooks/useBackBlock';


const STEPS = ['거래 서명', '네트워크 전파', '체인 컨펌', '소유권 이전'] as const;
const SCHEDULE_MS = [0, 800, 2000, 4000];

export default function CardTradeProcessingOverlay() {
  useBackBlock(true, { message: '유저 간 체이닝 거래를 처리 중입니다' });

  const [active, setActive] = React.useState(0);
  React.useEffect(() => {
    const timers = SCHEDULE_MS.map((ms, i) => setTimeout(() => setActive(i), ms));
    return () => timers.forEach(clearTimeout);
  }, []);

  const reduced = useReducedMotion();

  return (
    <div
      className="fixed inset-0 z-[80] grid place-items-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="peer-chain-title"
      aria-describedby="peer-chain-desc"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl outline outline-1 -outline-offset-1 outline-black/5 dark:bg-zinc-900">
        {/* 헤더 */}
        <div className="mb-3 flex items-center gap-2">
          <Loader2 className="size-5 animate-spin text-blue-600" aria-hidden />
          <h2 id="peer-chain-title" className="text-lg font-semibold">유저 간 체이닝 교환 진행</h2>
        </div>

        {/* 트랙: 좌(판매자) ↔ 체인 아이콘 ↔ 우(구매자) */}
        <TransferTrack reduced={!!reduced} />

        {/* 단계 표시 */}
        <ol className="mt-3 space-y-2" aria-live="polite" id="peer-chain-desc">
          {STEPS.map((label, i) => {
            const state = i < active ? 'done' : i === active ? 'active' : 'todo';
            const dot =
              state === 'done' ? 'bg-indigo-500' :
              state === 'active' ? 'bg-pink-600' :
              'bg-zinc-300 dark:bg-zinc-700';
            const text =
              state === 'active' ? 'font-medium' :
              state === 'todo' ? 'text-zinc-500' : 'text-zinc-700';
            return (
              <li key={label} className="flex items-center gap-3 text-sm">
                <span className={`inline-block size-2.5 rounded-full ${dot}`} aria-hidden />
                <span className={text}>{label}</span>
              </li>
            );
          })}
        </ol>

        {/* 안내 문구 */}
        <div className="mt-3 space-y-1 text-xs text-zinc-500">
          <p>아티스트의 순간이 당신의 체이닝으로 이어집니다!</p>
          {/* <DelayNotices /> */}
        </div>
      </div>
    </div>
  );
}

// 지연 알림
// function DelayNotices() {
//   const [t20, setT20] = React.useState(false);
//   const [t60, setT60] = React.useState(false);
//   React.useEffect(() => {
//     const a = setTimeout(() => setT20(true), 1000);
//     const b = setTimeout(() => setT60(true), 4000);
//     return () => { clearTimeout(a); clearTimeout(b); };
//   }, []);
//   return (
//     <>
//       {t20 && <p>네트워크 컨펌 대기 중입니다!</p>}
//       {t60 && <p>최종 소유권 이전을 마무리 중입니다!</p>}
//     </>
//   );
// }

/** 좌우 유저 아이콘 사이: 체인 아이콘 5개(기본) 미세 요동 */
function TransferTrack({ reduced, linkCount = 7 }: { reduced: boolean; linkCount?: number }) {
  const COLORS = ['#00b1ff', '#5e00ff', '#b833f3', '#02f2ff'];
  const DELAY_STEP = 0.08; // 위상차

  return (
    <div className="relative h-16 rounded-xl">
      <div className="flex items-center justify-between px-6">
        <UserStar className="h-10 w-10 text-pink-500" aria-label="Seller" />

        <div className="flex items-center gap-3">
          {Array.from({ length: linkCount }).map((_, i) => (
            <motion.span
              key={i}
              className="grid place-items-center"
              animate={reduced ? {} : { y: [0, -3, 0], rotate: [-4, 4, -4], scale: [1, 1.04, 1] }}
              transition={
                reduced ? undefined : { duration: 0.8, repeat: Infinity, ease: 'easeInOut', delay: i * DELAY_STEP }
              }
              style={{ color: COLORS[i % COLORS.length] }}
              aria-hidden
            >
              <ChainIcon className="h-5 w-5 opacity-90" />
            </motion.span>
          ))}
        </div>

        <UserPen className="h-10 w-10 text-indigo-500" aria-label="Buyer" />
      </div>
    </div>
  );
}
