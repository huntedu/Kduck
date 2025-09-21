// src/store/auth.ts
'use client';
import { create } from 'zustand';
import type { User } from '@/api/user/types';

type AuthState = {
  user: User | null;
  initialized: boolean;
};

type AuthActions = {
  setUser: (u: User | null) => void;
  setInitialized: (v: boolean) => void;
  reset: () => void;
};

export const useAuthStore = create<AuthState & AuthActions>((set) => ({
  user: null,
  initialized: false,
  setUser: (u) => set({ user: u }),
  setInitialized: (v) => set({ initialized: v }),
  reset: () => set({ user: null, initialized: true }),
}));