// src/components/organisms/PackPurchaseOpen.tsx
'use client';
import { Button } from '@/components/ui/button';
import { usePurchase } from '@/store/purchase';
import { Home, Undo2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import PackOpenAnimation from '@/components/organisms/PackOpenAnimation';


export default function PackPurchaseOpen() {
  const { packOpen, closePackOpen, lastResult } = usePurchase();
  const router = useRouter();
  if (!packOpen) return null;

  const items = lastResult?.items ?? [];
  const gained = items.length;

  return (
    <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur">
      <div className="mx-auto max-w-3xl min-h-dvh flex flex-col items-center justify-center p-6 text-center text-white">
        {/* 상단 제목 */}
        <div className="space-y-1">
          <h2 className="text-xl font-semibold">
            {gained > 0 ? `획득한 카드 ${gained}개` : '팩 오픈'}
          </h2>
          {lastResult && (
            <p className="text-xs text-white/70">
              주문번호 #{lastResult.orderId}
            </p>
          )}
        </div>

        {/* 콘텐츠 영역 */}
        <div className="mt-6 aspect-[4/3] w-full rounded-xl bg-neutral-800 ring-1 ring-white/10 p-4">
          <PackOpenAnimation items={items} onDone={() => {}} onSkip={() => {}} />
        </div>

        {/* 액션 버튼: 세로 스택, 가운데 정렬 */}
        <div className="w-2/3 flex flex-col mx-auto mt-10 gap-3">
          {/* 상단: 마이페이지로 이동 (흰색 버튼) */}
          <Button
            className="w-full bg-white text-black hover:bg-white/90"
            onClick={() => { closePackOpen(); router.push('/profile/my') }}
          >
            <Home className="mr-2 size-4" />
            마이페이지로 이동
          </Button>

          {/* 하단: 닫기 (회색 버튼) */}
          <Button variant="secondary" className="w-full" onClick={closePackOpen}>
            <Undo2 className="mr-2 size-4" />
            닫기
          </Button>
        </div>
      </div>
    </div>
  )
}
