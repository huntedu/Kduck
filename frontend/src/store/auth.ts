'use client';
import { create } from 'zustand';
import type { User } from '@/api/user/types';
import { getMe as fetchMe } from '@/api/user';
import { logout as requestLogout } from '@/api/auth';
import { BlockList } from 'net';

type AuthState = {
  user: User | null;
  loading: boolean;
  error?: string | null;
  initialized: boolean;
  _inFlight: boolean;
};

type AuthActions = {
  setUser: (user: User | null) => void;
  hydrate: () => Promise<void>;
  clear: () => void;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState & AuthActions>((set, get) => ({
  user: null,
  loading: false,
  error: null,
  initialized: false,
  _inFlight: false,

  setUser: (user) => set({ user }),

  hydrate: async () => {
    const { _inFlight } = get();
    if (_inFlight) return;                 // 동시 호출 방지

    set({ loading: true, error: null, _inFlight: true });
    try {
      const me = await fetchMe();
      set({ user: me, loading: false, error: null, initialized: true });
    } catch (err: any) {
      // 401 등은 비로그인 상태로 확정
      set({ user: null, loading: false, error: null, initialized: true });
    } finally {
      set({ _inFlight: false });
    }
  },

  clear: () => set({ user: null, error: null }),

  logout: async () => {
    try {
      await requestLogout();
    } finally {
      set({ user: null, loading: false });
    }
  },
}));


