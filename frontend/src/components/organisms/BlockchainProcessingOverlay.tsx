// src/components/organisms/BlockchainProcessingOverlay.tsx
'use client';

import * as React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Loader2, Link } from 'lucide-react';
import { useBackBlock } from '@/hooks/useBackBlock';

const STEPS = ['서명 준비', '네트워크 전파', '컨펌 대기', '정산 처리'] as const;
const SCHEDULE_MS = [0, 4000, 12000, 22000];
const COLOR_SEQUENCE = ['#00b1ff', '#5e00ff', '#b833f3', '#02f2ffff'];

export default function BlockchainProcessingOverlay() {
  useBackBlock(true, { message: '블록체인을 처리 중입니다!' });

  const [active, setActive] = React.useState(0);
  React.useEffect(() => {
    const timers = SCHEDULE_MS.map((ms, idx) => setTimeout(() => setActive(idx), ms));
    return () => timers.forEach(clearTimeout);
  }, []);

  const reduced = useReducedMotion();

  return (
    <div
      className="fixed inset-0 z-[80] grid place-items-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bc-title"
      aria-describedby="bc-desc"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl outline outline-1 -outline-offset-1 outline-black/5 dark:bg-zinc-900">
        {/* 헤더 */}
        <div className="mb-3 flex items-center gap-2">
          <Loader2 className="size-5 animate-spin text-blue-600" aria-hidden />
          <h2 id="bc-title" className="text-lg font-semibold">블록체인 처리 중</h2>
        </div>

        {/* 컨베이어: 재배열 + 체인 아이콘 */}
        <ReorderLoop reduced={!!reduced} />

        {/* 단계 표시 */}
        <ol className="mt-4 space-y-2" aria-live="polite" id="bc-desc">
          {STEPS.map((label, i) => {
            const state = i < active ? 'done' : i === active ? 'active' : 'todo';
            const dot =
              state === 'done' ? 'bg-emerald-500' :
              state === 'active' ? 'bg-blue-600' :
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

        {/* 안내 문구 + 지연 안내 */}
        <div className="mt-3 space-y-1 text-xs text-zinc-500">
          <p>랜덤 체이닝이 시작됩니다! 두구두구...</p>
          <DelayNotices />
        </div>
      </div>
    </div>
  );
}

function DelayNotices() {
  const [t20, setT20] = React.useState(false);
  const [t60, setT60] = React.useState(false);

  React.useEffect(() => {
    const a = setTimeout(() => setT20(true), 20000);
    const b = setTimeout(() => setT60(true), 60000);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);

  return (
    <>
      {t20 && <p>체이닝이 진행되고 있습니다! 잠시만 기다려주세요</p>}
      {t60 && <p>체이닝이 완료되고 있습니다! 조금만 기다려주세요</p>}
    </>
  );
}

/** 재배열 루프: 아이콘들이 주기적으로 섞이며 layout 스프링으로 자연 이동 */
function ReorderLoop({ reduced }: { reduced: boolean }) {
  const base = React.useMemo(
    () =>
      Array.from({ length: 10 }).map((_, i) => ({
        id: i,
        color: COLOR_SEQUENCE[i % COLOR_SEQUENCE.length],
        phase: (i % 5) * 0.06, // y 바운스 위상차
      })),
    []
  );
  const [items, setItems] = React.useState(base);

  React.useEffect(() => {
    if (reduced) return;
    const it = setInterval(() => {
      const n = 1 + Math.floor(Math.random() * 3); // 앞 1~3개 뒤로 보내기
      setItems((prev) => [...prev.slice(n), ...prev.slice(0, n)]);
    }, 1100);
    return () => clearInterval(it);
  }, [reduced]);

  return (
    <div className="relative h-14 overflow-hidden rounded-xl bg-gradient-to-r from-zinc-50 to-zinc-100 dark:from-zinc-800 dark:to-zinc-700">
      {!reduced ? (
        <div className="absolute inset-0 flex items-center justify-center gap-3 px-4" aria-hidden>
          {items.map((it) => (
            <motion.div
              key={it.id}
              layout                                 /* 기본 레이아웃 스프링 사용 */
              className="grid place-items-center"
            >
              <motion.span
                animate={{ y: [0, -6, 0] }}        /* 미세 바운스 */
                transition={{ duration: 1.2, repeat: Infinity, repeatType: 'mirror', delay: it.phase }}
                className="inline-flex"
                style={{ color: it.color }}        /* Lucide는 currentColor 사용 */
              >
                <Link className="h-7 w-7 opacity-90" />
              </motion.span>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="absolute inset-0 grid place-items-center text-[10px] text-zinc-500">
          BLOCK · PROPAGATE · CONFIRM
        </div>
      )}
    </div>
  );
}
