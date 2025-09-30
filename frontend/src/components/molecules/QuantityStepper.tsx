// src/components/molecules/QuantityStepper.tsx
'use client';
import { Button } from '@/components/ui/button';
import { useCallback, useMemo } from 'react';


// 구매 불가 사유
type Reason =
  | 'OUT_OF_STOCK'
  | 'OVER_TOTAL_LIMIT'
  | 'OVER_ONCE_LIMIT'
  | 'PACK_UPCOMING'
  | 'PACK_ENDED'
  | null;


export default function QuantityStepper({
  value, onDec, onInc, disabled,
  min = 1,
  max = null,
  reason = null,
  loading = false,
  onClamp,
}: { 
  value: number;
  onDec: () => void; 
  onInc: () => void; 
  disabled?: boolean;
  min?: number;       
  max?: number | null;
  reason?: Reason;    
  loading?: boolean;  
  onClamp?: (dir: 'inc' | 'dec', at: number) => void; 
}) {
  const atMin = value <= min;
  const atMax = max !== null && value >= max;             

  const inc = useCallback(() => {                         
    if (disabled || loading) return;                      
    if (max === null || value < max) onInc();             
    else onClamp?.('inc', max);                           
  }, [disabled, loading, max, value, onInc, onClamp]);    

  const dec = useCallback(() => {                         
    if (disabled || loading) return;                      
    if (value > min) onDec();                             
    else onClamp?.('dec', min);                           
  }, [disabled, loading, value, min, onDec, onClamp]);    

  const titleForInc = useMemo(() => {                     
    if (loading) return '로딩 중';                         
    if (disabled) return undefined;                       
    if (max === null || !atMax) return undefined;         
    switch (reason) {                                     
      case 'OVER_TOTAL_LIMIT': return '내 남은 한도 0개';   
      case 'OVER_ONCE_LIMIT':  return `1회 최대 ${max}개`; 
      case 'OUT_OF_STOCK':     return '품절로 수량 증가 불가';
      case 'PACK_UPCOMING':    return '판매 시작 전';       
      case 'PACK_ENDED':       return '판매 종료됨';        
      default:                 return `최대 ${max}개`;      
    }
  }, [loading, disabled, max, atMax, reason]);             

  return (
    <div className="flex w-full items-center justify-between">
      <Button
        size="icon" 
        variant="outline" 
        onClick={dec} 
        disabled={disabled || loading || atMin}
        aria-label="수량 감소"
      >
        -
      </Button>
      <span 
        className="min-w-10 text-center tabular-nums"
        role="spinbutton"
        aria-valuemin={min}
        aria-valuemax={max ?? undefined}
        aria-valuenow={value} 
        aria-label="구매 수량"
      >
        {loading ? '…' : `${value}개`}
      </span>
      <Button
        size="icon" 
        variant="outline" 
        onClick={inc} 
        disabled={disabled || loading || atMax}
        title={titleForInc}
        aria-label="수량 증가"
      >
        +
      </Button>
    </div>
  );
}
