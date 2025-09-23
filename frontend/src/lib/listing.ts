// src/lib/listing.ts// src/lib/listing.ts
import type { ListingSummary, ListingStatus } from '@/api/listing/types';

export const isListed = (l?: ListingSummary) => l?.status === 'ACTIVE';
export const isSellable = (l?: ListingSummary) =>
  !l || l.status === 'CANCELED' || l.status === 'EXPIRED';
export const statusLabel = (s?: ListingStatus) =>
  s === 'ACTIVE' ? '판매 중'
: s === 'SOLD' ? '판매 완료'
: s === 'CANCELED' ? '판매 취소됨'
: s === 'EXPIRED' ? '만료'
: undefined;
