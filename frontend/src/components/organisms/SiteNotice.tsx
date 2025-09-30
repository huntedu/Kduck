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
          <DialogTitle className='text-center'>크덕, 알고 보면 더! 재밌습니다!</DialogTitle>
        </DialogHeader>

        <div className="space-y-2 text-gray-600 dark:text-gray-300">
          <div className='py-2'>
            <p>💜 소보로란?</p>
            <p>크덕만의 가상화폐 단위 입니다. 가입 즉시 10만 소보로가 지급되며 팩 구매와 유저 간 거래를 위해 사용됩니다!</p>
          </div>
          <div className='py-2'>
            <p>💙 꼭 가입을 해야 하나요?</p> 
            <p>네, 가입을 해야만 계좌 생성 및 소보로 지급이 진행되어 서비스를 온전히 사용하실 수 있습니다!</p>
          </div>
          <div className='py-2'>
            <p>💜 팩에서 카드가 뽑히는 기준이 뭔가요?</p>
            <p>팩으로 뽑을 수 있는 카드의 수량이 정해져 있습니다. "완전 랜덤"으로 카드가 민팅 됩니다!  *민팅: NFT를 발행하는 행위</p>
          </div>
          <div className='py-2'>
            <p>💙 오퍼와 지정가 판매가 뭔가요?</p> 
            <p>오퍼는 NFT 소유자에게 가격 제안을 하는 것입니다! 당근에서 '삽니다'와 비슷하죠?</p>
            <p>지정가 판매는 소유자가 NFT를 가격을 정해 마켓에 올리는 것입니다! 당근에서 '팝니다'와 비슷하죠?</p>
          </div>
        </div>

        <DialogFooter className="sm:justify-between">
          <Button variant="outline" className="btn" onClick={() => dismiss()}>닫기</Button>
          <Button className="btn-holo-fill text-white" onClick={() => dismiss(true)}>다시 보지 않기</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
