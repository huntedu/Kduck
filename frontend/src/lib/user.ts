// src/lib/user.ts
import type { UserSummary } from '@/types/userApi';

const BASE_URL = 'https://www.kduck.store';

type FetchOpts = Omit<RequestInit, 'method'> & { method?: 'GET'|'POST'|'PUT'|'DELETE' };

export async function apiFetch<T>(
  path: string,
  opts: FetchOpts = {}
): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    credentials: 'include',          // 세션 쿠키 전달 (스프링 시큐리티)
    headers: { 'Content-Type': 'application/json', ...(opts.headers ?? {}) },
    ...opts,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`API ${res.status}: ${text || res.statusText}`);
  }
  return (await res.json()) as T;
}

// 편의 함수
export const getUserSummary = (userId?: number) =>
  apiFetch<UserSummary>(`/user/${userId}/summary`);

export const logout = () =>
  fetch('/logout', { method: 'POST', credentials: 'include' });
