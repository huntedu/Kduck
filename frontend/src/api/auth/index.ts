// src/api/auth/index.ts

import axiosInstance from '@/utils/axiosInstance';
import { AuthUser } from './types';

// 구글 로그인
export async function loginWithGoogle(): Promise<void> {
  await axiosInstance.get('/auth/login/google');
}

// 카카오 로그인
export async function loginWithKakao(): Promise<void> {
  await axiosInstance.get('/auth/login/kakao');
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
