// src/components/organisms/PackOpenAnimation.tsx
'use client';
import { motion, useReducedMotion } from 'framer-motion';


type Item = {
  cardId: number;
  nftId: number;
  serialNum: number;
  cardName: string;
  imageUrl: string | null;
  videoUrl: string | null;
};

type Props = {
  items: Item[];
  onDone?: () => void;
  onSkip?: () => void;
};

export default function PackOpenAnimation({ items }: Props) {
  // 모션 축소 환경 감지
  const reduced = useReducedMotion();

  if (!items?.length) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <span className="text-white/70 text-sm">팩 오픈 애니메이션 자리</span>
      </div>
    );
  }

  // Framer Motion 적용 카드 래퍼
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 h-full">
      {items.map((it, i) => (
        <motion.div
          key={`${it.nftId}-${it.serialNum}`}
          className="relative aspect-[9/16] rounded-lg overflow-hidden bg-black/30 kpi-glow will-change-transform"
          // 카드 div 자체가 미세 점프
          animate={
            reduced
              ? undefined
              : { y: [0, -8, 0] }
          }
          transition={
            reduced
              ? undefined
              : { duration: 1.0, repeat: Infinity, repeatType: 'mirror', delay: i * 0.1 + (i % 3) * 0.03 }
          }
          // 접근성: 호버/포커스 시 일시 정지
          whileHover={reduced ? undefined : { y: 0, transition: { duration: 0.19 } }}
          whileFocus={reduced ? undefined : { y: 0, transition: { duration: 0.19 } }}
        >
          {it.videoUrl ? (
            <video
              src={it.videoUrl}
              className="w-full h-full object-cover"
              autoPlay
              loop
              muted
              playsInline
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={it.imageUrl ?? '/placeholder.png'}
              alt={it.cardName}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute bottom-0 inset-x-0 bg-black/50 px-2 py-1 text-left">
            <div className="text-xs truncate">{it.cardName}</div>
            <div className="text-[10px] text-white/70">#{it.serialNum}</div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
