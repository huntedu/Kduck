// src/components/organisms/SiteNotice.tsx
'use client';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useNoticeGate } from '@/hooks/useNoticeGate';

export default function SiteNotice() {
  const { open, dismiss } = useNoticeGate();

  return (
    <Dialog open={open} onOpenChange={(v) => !v && dismiss()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>안내</DialogTitle>
        </DialogHeader>

        <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
          <p>· 카드팩은 공개 시 전시됩니다.</p>
          <p>· 거래는 상세페이지에서 진행됩니다.</p>
          <p>· 판매 등록이 없으면 보유자에게 오퍼를 보낼 수 있습니다.</p>
        </div>

        <DialogFooter className="sm:justify-between">
          <Button variant="outline" className="btn" onClick={() => dismiss()}>닫기</Button>
          <Button className="btn-holo-fill text-white" onClick={() => dismiss(true)}>다시 보지 않기</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
