'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth';
import { LoginButton } from '@/components/molecules/LoginButton';

export default function ProfilePage() {
    const user = useAuthStore((s) => s.user)
    const loading = useAuthStore((s) => s.loading)
    const hydrate = useAuthStore((s) => s.hydrate)

    useEffect(() => {
      // 탭 전환 등으로 초기 하이드레이션이 누락되었을 때 보강
      if (user == null && !loading) {
        hydrate()
      }
    }, [user, loading, hydrate])

    if (loading) return <div className="mx-auto max-w-3xl p-6">로딩...</div>;
    if (!user) {
        return (
            <div className="mx-auto max-w-3xl p-6">
                <h1 className="mb-3 text-2xl font-semibold">마이페이지</h1>
                <p className="text-gray-600 mb-4">로그인이 필요합니다.</p>
                <LoginButton />
            </div>
        );
    } 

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