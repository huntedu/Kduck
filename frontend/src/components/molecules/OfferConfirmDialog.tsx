// src/components/molecules/OfferConfirmDialog.tsx
'use client';
import * as React from 'react';
import {
  AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription,
  AlertDialogFooter, AlertDialogCancel, AlertDialogAction,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';


type Variant = 'accept' | 'reject' | 'cancel';

// 버튼 엘리먼트의 표준 props로 한정
type ButtonLikeProps = React.ComponentPropsWithoutRef<'button'> & {
  className?: string;
  'aria-disabled'?: boolean;
};

type Props = {
  trigger: React.ReactElement<ButtonLikeProps>;
  variant: Variant;
  onConfirm: () => void;
  disabled?: boolean;           // 진행 중 잠금
  description?: string;         // 필요 시 오버라이드
  confirmText?: string;         // 필요 시 오버라이드
  cancelText?: string;          // 필요 시 오버라이드
};

const LABELS: Record<Variant, { title: string; description: string; confirm: string; cancel: string }> = {
  accept: {
    title: '이 오퍼를 수락할까요?',
    description: '수락 시 거래가 진행되며 수수료가 차감됩니다',
    confirm: '수락',
    cancel: '닫기',
  },
  reject: {
    title: '이 오퍼를 거절할까요?',
    description: '거절 후에는 되돌릴 수 없습니다',
    confirm: '거절',
    cancel: '닫기',
  },
  cancel: {
    title: '이 오퍼를 취소할까요?',
    description: '취소 후에는 되돌릴 수 없습니다',
    confirm: '취소',
    cancel: '닫기',
  },
};

export default function OfferConfirmDialog({
  trigger, variant, onConfirm, disabled,
  description, confirmText, cancelText,
}: Props) {
  const t = LABELS[variant];
  const [open, setOpen] = React.useState(false);
  const isDisabled = !!disabled;

  // disabled로 전환되면 열려있던 다이얼로그 닫기
  React.useEffect(() => {
    if (isDisabled && open) setOpen(false);
  }, [isDisabled, open]);

  // 1) 제네릭 고정
  const enhancedTrigger = React.cloneElement<ButtonLikeProps>(trigger, {
    disabled: isDisabled || trigger.props.disabled,
    'aria-disabled': isDisabled || trigger.props['aria-disabled'],
    type: trigger.props.type ?? 'button',
    tabIndex: isDisabled ? -1 : trigger.props.tabIndex,
    role: trigger.props.role ?? 'button',
    className: cn(trigger.props.className, isDisabled && 'opacity-60 pointer-events-none cursor-not-allowed'),

    // 2) 이벤트 제네릭 명시
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
      if (isDisabled) { e.preventDefault(); e.stopPropagation(); return; }
      trigger.props.onClick?.(e);
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (isDisabled && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); return; }
      trigger.props.onKeyDown?.(e);
    },
  });

  return (
    <AlertDialog open={open} onOpenChange={(next) => { if (!isDisabled) setOpen(next); }}>
      <AlertDialogTrigger asChild>{enhancedTrigger}</AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader className="text-center space-y-1 sm:text-center mb-4">
          <AlertDialogTitle>
            {t.title}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {description ?? t.description}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className="grid grid-cols-2 gap-9">
          <AlertDialogCancel 
            disabled={isDisabled}
            className="btn cursor-pointer"
          >
            {cancelText ?? t.cancel}
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={isDisabled}
            onClick={() => { if (isDisabled) return; onConfirm(); }}
            className="btn-holo-fill cursor-pointer"
          >
            {confirmText ?? t.confirm}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}