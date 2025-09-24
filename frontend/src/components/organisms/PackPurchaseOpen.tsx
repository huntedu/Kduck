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
          <h1 className="text-2xl font-semibold text-holo-hero">
            {gained > 0 ? `${gained}개의 NFT를 당신의 체인 속에 저장 ⭐` : '팩 오픈'}
          </h1>
        </div>

        {/* 콘텐츠 영역 */}
        <div className="mt-6 aspect-[4/3] w-full p-4">
          <PackOpenAnimation items={items} onDone={() => {}} onSkip={() => {}} />
        </div>

        {/* 액션 버튼: 세로 스택, 가운데 정렬 */}
        <div className="mt-10 w-full max-w-lg mx-auto flex items-center gap-3">
          {/* 상단: 마이페이지로 이동  */}
          <Button
            className="flex-1 justify-center w-full btn-holo-fill"
            onClick={() => { closePackOpen(); router.push('/profile/my') }}
          >
            <Home className="mr-2 size-4" />
            마이페이지로 이동
          </Button>

          {/* 하단: 닫기  */}
          <Button
            variant="secondary" 
            className="flex-1 justify-center w-full btn border-gradient" 
            onClick={closePackOpen}
          >
            <Undo2 className="mr-2 size-4" />
            닫기
          </Button>
        </div>
      </div>
    </div>
  )
}
