'use client';
import { create } from 'zustand';
import type { User } from '@/api/user/types';
import { getMe as fetchMe } from '@/api/user';
import { logout as requestLogout } from '@/api/auth';

type AuthState = {
  user: User | null;
  loading: boolean;
  error?: string | null;
};

type AuthActions = {
  setUser: (user: User | null) => void;
  hydrate: () => Promise<void>;
  clear: () => void;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState & AuthActions>((set) => ({
  user: null,
  loading: false,
  error: null,

  setUser: (user) => set({ user }),

  hydrate: async () => {
    set({ loading: true, error: null });
    try {
      const me = await fetchMe();
      set({ user: me, loading: false });
    } catch (err: any) {
      // 401 등은 비로그인 상태로 간주
      set({ user: null, loading: false, error: null });
    }
  },

  clear: () => set({ user: null, error: null }),

  logout: async () => {
    try {
      await requestLogout();
    } finally {
      set({ user: null });
    }
  },
}));


