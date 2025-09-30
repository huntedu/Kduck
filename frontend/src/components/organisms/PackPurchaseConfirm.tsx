// src/components/organisms/PackPurchaseConfirm.tsx
'use client';
import { toast } from 'sonner';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { usePurchase } from '@/store/purchase';

export default function PackPurchaseConfirm() {
  const { status, buy } = usePurchase();
  const open = status === 'confirm';

  return (
    <AlertDialog open={open}>
      <AlertDialogContent>
        <AlertDialogHeader className="text-center space-y-1 sm:text-center">
          <AlertDialogTitle className="text-xl">구매 확인</AlertDialogTitle>
        </AlertDialogHeader>
        <p className="text-sm text-muted-foreground text-center mb-4">
          구매하시겠습니까? 완료된 거래는 취소할 수 없습니다.
        </p>
        <AlertDialogFooter className="grid grid-cols-2 gap-9">
          <AlertDialogCancel 
            onClick={() => usePurchase.setState({ status: 'idle' })}
            className="btn cursor-pointer"
          >
            취소
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={async () => {
              try {
                await buy();                // 처리중 → 닫힘
                toast.success('구매가 완료되었습니다'); // 완료 토스트만 표시
              } catch (err: any)  {
                toast.error(err?.message || '구매에 실패했습니다'); // 에러 토스트만 표시
              }
            }}
            className="btn-holo-fill cursor-pointer"
          >
            예, 구매합니다
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
