// src/features/profile/edit/atoms/SectionCard.tsx

'use client';
import { cn } from '@/lib/utils';

export default function SectionCard({
  title,
  desc,
  children,
  className,
}: {
  title?: string;
  desc?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('mb-8 p-6 border rounded-2xl', className)}>
      {(title || desc) && (
        <div className="mb-6">
          {title && <h3 className="text-lg font-semibold">{title}</h3>}
          {desc && <p className="text-sm text-gray-600 mt-1">{desc}</p>}
        </div>
      )}
      {children}
    </div>
  );
}
