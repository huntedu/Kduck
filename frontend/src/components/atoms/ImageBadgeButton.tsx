// src/features/profile/edit/atoms/ImageBadgeButton.tsx

'use client';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function ImageBadgeButton({
  icon,
  className,
  ...rest
}: React.ComponentProps<typeof Button> & { icon: React.ReactNode }) {
  return (
    <Button
      size="sm"
      className={cn('absolute -bottom-2 -right-2 rounded-full h-8 w-8 p-0', className)}
      variant="secondary"
      {...rest}
    >
      {icon}
    </Button>
  );
}
