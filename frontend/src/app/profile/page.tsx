'use client';

import { useEffect, useRef } from 'react';
import { LoginRequired } from '@/components/molecules/LoginRequired';
import { useAuthStore } from '@/store/auth';

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const loading = useAuthStore((s) => s.loading);
  const hydrate = useAuthStore((s) => s.hydrate);
  const logout = useAuthStore((s) => s.logout); // 토큰/세션 정리 함수가 있으면 사용

  const tried = useRef(false);
  useEffect(() => {
    if (tried.current) return;
    tried.current = true;

    if (!user && !loading) {
      Promise.resolve(hydrate()).catch(() => {
        logout?.();
      });
    }
  }, [user, loading, hydrate, logout]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl p-6 flex flex-col items-center justify-center min-h-[300px]">
        <div>로딩...</div>
      </div>
    );
  }

  if (!user) return <LoginRequired />;

  return (
    <div className="mx-auto max-w-3xl p-6">
      <h1 className="mb-3 text-2xl font-semibold">마이페이지</h1>
      <div className="rounded-xl border p-4">
        <div className="mb-1 text-sm text-gray-500">이름</div>
        <div className="mb-3">{user.name}</div>
        <div className="mb-1 text-sm text-gray-500">이메일</div>
        <div className="mb-3">{user.email}</div>
      </div>
    </div>
  );
}
