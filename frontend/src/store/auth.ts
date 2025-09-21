// src/store/auth.ts
'use client';
import { create } from 'zustand';
import type { User } from '@/api/user/types';
import { AxiosInstance } from 'axios';
import axiosInstance from '@/utils/axiosInstance';

type AuthState = {
  user: User | null;
  balance: number;
  initialized: boolean;
};

type AuthActions = {
  setUser: (u: User | null) => void;
  setBalance: (b: number) => void;
  setInitialized: (v: boolean) => void;
  reset: () => void;
};

export async function logout(): Promise<void> {
  await axiosInstance.post('./auth/logout', {}, { withCredentials: true })
}

export const useAuthStore = create<AuthState & AuthActions>((set) => ({
  user: null,
  balance: 0,
  initialized: false,
  setUser: (u) => set({ user: u }),
  setInitialized: (v) => set({ initialized: v }),
  setBalance: (b) => set({ balance: b }),
  reset: () => set({ user: null, balance: 0, initialized: true })
}));

export function useIsAuthenticated() {
  return useAuthStore((s) => !!s.user)
}