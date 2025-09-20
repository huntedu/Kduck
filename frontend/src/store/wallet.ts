// src/store/wallet.ts
'use client';

import { createZStore } from './createStore';

type WalletState = {
  /** 사용자 보유 소보로 */
  balance: number;
};

type WalletActions = {
  setBalance: (v: number) => void;
  increase: (v: number) => void;
  decrease: (v: number) => void;
  reset: () => void;
};

export const useWalletStore = createZStore<WalletState & WalletActions>(
  (set) => ({
    balance: 0,

    setBalance: (v) => set({ balance: v }),

    increase: (v) =>
      set((s: any) => {
        s.balance += v;
      }),

    decrease: (v) =>
      set((s: any) => {
        s.balance = Math.max(0, s.balance - v);
      }),

    reset: () => set({ balance: 0 }),
  }),
  // 잔액은 새로고침 후에도 유지되면 UX가 좋아서 persist 권장
  // (어차피 결제/구매 후에는 서버가 소스 오브 트루스이므로
  // 페이지 진입 시 서버값으로 한 번 동기화해주면 됨)
  { persist: true, name: 'wallet' }
);
