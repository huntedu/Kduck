// src/store/auth.ts
'use client';
import type { UserSummary } from '@/api/user/types';
import { getUserSummary } from '@/api/user';
import { logout as requestLogout } from '@/api/auth';
import { createZStore } from './createStore';
import { useShallow } from 'zustand/react/shallow'

type AuthState = {
  user: UserSummary  | null;
  loading: boolean;
  initialized: boolean;
  _inFlight: boolean;
};

type AuthActions = {
  setUser: (user: UserSummary  | null) => void;
  hydrate: (userId: number) => Promise<void>;
  logout: () => Promise<void>;
  reset: () => void;
};

export const useAuthStore = createZStore<AuthState & AuthActions>((set, get) => ({
  user: null,
  loading: false,
  initialized: false,
  _inFlight: false,

  setUser: (u) => set({ user: u }),

  hydrate: async (userId: number) => {
    if (get()._inFlight || get().initialized) return;

    set({ loading: true, _inFlight: true });
    try {
      const summary = await getUserSummary(userId);
      set({ user: summary, loading: false, initialized: true });
    } catch {
      // 401 등은 비로그인 상태로 확정
      set({ user: null, loading: false, initialized: true });
    } finally {
      set({ _inFlight: false });
    }
  },

  reset: () => set({ user: null, loading: false, initialized: false, _inFlight: false }),

  logout: async () => {
    try {
      await requestLogout();
    } finally {
      set({ user: null, loading: false });
    }
  },
}));

export const useAuth = () =>
  useAuthStore(
    useShallow((s) => ({
      user: s.user,
      loading: s.loading,
      initialized: s.initialized,
    }))
  );

export const useIsAuthenticated = () => useAuthStore((s) => Boolean(s.user));