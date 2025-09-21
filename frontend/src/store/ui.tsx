// src/store/ui.ts
'use client';

import { create } from 'zustand';

export type AlertType = 'info' | 'success' | 'warn' | 'error';

export type Alert = {
  id: string
  message: string
  type: AlertType
}

type UIState = {
  /** 로그인 모달 On/Off */
  loginOpen: boolean;

  /** 간단한 알림 큐(토스트/알럿) */
  alerts: Alert[]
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

export const useUIStore = create<UIState & UIActions>(
  (set) => ({
    loginOpen: false,
    alerts: [],

    openLogin: () => set({ loginOpen: true }),
    closeLogin: () => set({ loginOpen: false }),

    alert: (message, type = 'info') => {
      const id =
      globalThis.crypto?.randomUUID?.() ??
      Math.random().toString(36).slice(2)
    const newAlert: Alert = { id, message, type }
    set((state) => ({ alerts: [...state.alerts, newAlert] }))
    return id
    },

    removeAlert: (id) =>
      set((state) => ({
        alerts: state.alerts.filter((a) => a.id !== id),
      })),
  
    clearAlerts: () => set({ alerts: [] }),
  }),
);
