// src/store/ui.ts
'use client';

import { createZStore } from './createStore';

export type AlertType = 'info' | 'success' | 'warn' | 'error';

type UIState = {
  /** 로그인 모달 On/Off */
  loginOpen: boolean;

  /** 간단한 알림 큐(토스트/알럿) */
  alerts: Array<{ id: string; message: string; type: AlertType }>;
};

type UIActions = {
  // 로그인 모달
  openLogin: () => void;
  closeLogin: () => void;

  // 알림
  alert: (message: string, type?: AlertType) => string; // id 반환
  removeAlert: (id: string) => void;
  clearAlerts: () => void;
};

export const useUIStore = createZStore<UIState & UIActions>(
  (set) => ({
    loginOpen: false,
    alerts: [],

    openLogin: () => set({ loginOpen: true }),
    closeLogin: () => set({ loginOpen: false }),

    alert: (message, type = 'info') => {
      const id = globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
      set((s: any) => {
        s.alerts.push({ id, message, type });
      });
      return id;
    },

    removeAlert: (id) =>
      set((s: any) => {
        s.alerts = s.alerts.filter((a: any) => a.id !== id);
      }),

    clearAlerts: () => set({ alerts: [] }),
  }),
  // UI는 보통 새로고침 때 초기화가 자연스러워서 persist 비권장
  { persist: false }
);
