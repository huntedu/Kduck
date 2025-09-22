// src/components/atoms/OfferButton.tsx
'use client';
import { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { useOfferDialog } from '@/store/offerDialog';
import { cn } from '@/lib/utils';


type Mode = 'card' | 'nft';

export default function OfferButton({
  cardId,
  defaultMode = 'card',
  defaultNftId,
  className,
  children,
  variant = 'default',
}: {
  cardId: number;
  defaultMode?: Mode;
  defaultNftId?: number;
  className?: string;
  children?: ReactNode;
  variant?: 'default' | 'outline' | 'ghost' | 'secondary';
}) {
  const open = useOfferDialog((s) => s.open);

  return (
    <Button
      variant={variant}
      className={cn('w-full btn btn-holo-fill cursor-pointer', className)}
      onClick={() => open({ cardId, mode: defaultMode, nftId: defaultNftId })}
    >
      {children ?? '오퍼'}
    </Button>
  );
}

