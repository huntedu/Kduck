// src/components/organisms/PackPurchaseOpen.tsx
'use client';
import { Button } from '@/components/ui/button';
import { usePurchase } from '@/store/purchase';
import { Home, Undo2 } from 'lucide-react';
import { useRouter } from 'next/navigation';


export default function PackPurchaseOpen() {
  const { packOpen, closePackOpen } = usePurchase();
  const router = useRouter();
  if (!packOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur">
      <div className="mx-auto max-w-3xl min-h-dvh flex flex-col items-center justify-center p-6 text-center text-white">
        <div className="mt-8 aspect-[4/3] w-full rounded-xl bg-neutral-800 ring-1 ring-white/10
                        flex items-center justify-center">
          <span className="text-white/70 text-sm">팩 오픈 애니메이션 자리</span>
        </div>

        {/* 버튼: 세로 스택, 가운데 정렬 */}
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
