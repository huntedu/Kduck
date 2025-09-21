'use client';
import { usePurchase } from '@/store/purchase'; // 기존 store 사용
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { Home, Undo2 } from 'lucide-react';

export default function CardPurchaseComplete() {
  const { packOpen, closePackOpen } = usePurchase();
  const router = useRouter();
  if (!packOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur">
      <div className="flex flex-col items-center justify-center min-h-screen px-6">
        <div className="bg-white rounded-xl shadow-lg px-10 py-8 text-center w-full max-w-md">
          <h2 className="text-2xl font-bold mb-2">구매가 완료되었습니다</h2>
          <div className="flex flex-col gap-4 mt-10">
            <div className="flex gap-2">
              <Button variant="outline" className="w-1/2" onClick={closePackOpen}>
                <Undo2 className="mr-2 size-4" />
                상세로 돌아가기
              </Button>
              <Button className="w-1/2 bg-gradient-to-r from-blue-400 to-purple-400 text-white"
                onClick={() => { closePackOpen(); router.push('/profile'); }}>
                <Home className="mr-2 size-4" />
                마이페이지로 이동
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
