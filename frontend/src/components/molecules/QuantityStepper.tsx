// src/components/molecules/QuantityStepper.tsx
'use client';
import { Button } from '@/components/ui/button';

export default function QuantityStepper({
  value, onDec, onInc, disabled,
}: { value: number; onDec: () => void; onInc: () => void; disabled?: boolean }) {
  return (
    <div className="flex w-full items-center justify-between">
      <Button size="icon" variant="outline" onClick={onDec} disabled={disabled}>-</Button>
      <span className="min-w-10 text-center tabular-nums">{value}개</span>
      <Button size="icon" variant="outline" onClick={onInc} disabled={disabled}>+</Button>
    </div>
  );
}
