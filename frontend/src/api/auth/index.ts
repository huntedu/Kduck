// src/api/auth/index.ts

import axiosInstance from '@/utils/axiosInstance';
import { AuthUser } from './types';

export function loginWithProvider(provider: 'google' | 'kakao'): void {
  const url = `${axiosInstance.defaults.baseURL}/auth/login/${provider}`
  console.log('[LOGIN] redirect →', url)
  window.location.assign(url)
}

// 로그아웃
export async function logout(): Promise<void> {
  await axiosInstance.post('/logout');
}

// 내 정보 조회(로그인 유저)
export async function getMe(): Promise<AuthUser> {
  const response = await axiosInstance.get('/auth/me');
  return response.data;
}
