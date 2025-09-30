// src/api/auth/index.ts

import axiosInstance from '@/utils/axiosInstance';
import { AuthUser } from './types';

export function loginWithProvider(provider: 'google' | 'kakao'): void {
  const url = `${axiosInstance.defaults.baseURL}/auth/login/${provider}`
  // console.log('[LOGIN] redirect →', url)
  window.location.assign(url)
}

// 로그아웃
export async function logout(): Promise<void> {
  await axiosInstance.post('/logout');
}
