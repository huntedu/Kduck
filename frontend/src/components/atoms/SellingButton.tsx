// src/components/atoms/SellingButton.tsx
'use client';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useSellingDialog } from '@/store/sellingDialog';

export default function SellingButton({
  nftId,
  className,
  children = '판매하기',
  variant = 'default',
}: {
  nftId: number;
  className?: string;
  children?: React.ReactNode;
  variant?: 'default' | 'outline' | 'ghost' | 'secondary';
}) {
  const openDialog = useSellingDialog((s) => s.openDialog);
  
  return (
    <Button
      type="button"
      variant={variant}
      className={cn('w-full rounded-full btn-holo-fill text-white pointer-events-auto relative z-10', className)}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        openDialog({ nftId });
      }}
      data-role="selling-button"
    >
      {children}
    </Button>
  );
}
