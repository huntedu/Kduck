// src/store/purchase.ts
'use client';
import { create } from 'zustand';
import type { Pack } from '@/types/packMarket';

type Status = 'idle' | 'confirm' | 'processing';

type S = { 
  open: boolean; 
  pack?: Pack; 
  qty: number; 
  status: Status;
  packOpen: boolean;  // 구매 후 팩 오픈 오버레이
 };
type A = {
  openWith: (p: Pack) => void;
  close: () => void;
  inc: (max?: number) => void;
  dec: () => void;
  askConfirm: () => void;
  buy: () => Promise<void>;
  openPackOpen: () => void;
  closePackOpen: () => void;
};

export const usePurchase = create<S & A>((set, get) => ({
  open: false, 
  pack: undefined, 
  qty: 1, 
  status: 'idle',
  packOpen: false,

  openWith: (p) => set({ open: true, pack: p, qty: 1, status: 'idle' }),
  close: () =>
    set((s) =>
      s.status === 'processing'
        ? s
        : { open: false, pack: undefined, qty: 1, status: 'idle' }
    ),

  inc: (max) => set((s) => ({ qty: Math.min(max ?? 99, s.qty + 1) })), // per_wallet_limit 훅업 예정
  dec: () => set((s) => ({ qty: Math.max(1, s.qty - 1) })),

  askConfirm: () => set({ status: 'confirm' }),

  openPackOpen: () => set({ packOpen: true }),
  closePackOpen: () => set({ packOpen: false }),

  buy: async () => {
    set({ status: 'processing' });
    // TODO: BE 결제 API 호출
    await new Promise((r) => setTimeout(r, 1200)); // mock
    // 완료 애니메이션은 다음 단계. 지금은 닫기만.
    set({
      open: false,
      pack: undefined,
      qty: 1,
      status: 'idle',
      packOpen: true,
    });
  },
}));