// src/components/organisms/PackOpenAnimation.tsx  ← 임시 스텁
'use client';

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
  if (!items?.length) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <span className="text-white/70 text-sm">팩 오픈 애니메이션 자리</span>
      </div>
    );
  }

  // 임시: 정적 그리드 표시. 이후 Framer Motion으로 교체.
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 h-full">
      {items.map((it) => (
        <div key={`${it.nftId}-${it.serialNum}`} className="relative rounded-lg overflow-hidden bg-black/30">
          {it.videoUrl ? (
            <video src={it.videoUrl} className="w-full h-full object-cover" autoPlay loop muted playsInline />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={it.imageUrl ?? '/placeholder.png'} alt={it.cardName} className="w-full h-full object-cover" />
          )}
          <div className="absolute bottom-0 inset-x-0 bg-black/50 px-2 py-1 text-left">
            <div className="text-xs truncate">{it.cardName}</div>
            <div className="text-[10px] text-white/70">#{it.serialNum}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
