'use client';

import { useQuery } from '@tanstack/react-query';
import { getMe } from '@/api/user';
import { LoginButton } from '@/components/molecules/LoginButton';

export default function ProfilePage() {
    const { data, isLoading, isError } = useQuery({
        queryKey: ['me'],
        queryFn: getMe,
        retry: (count, err: any) => {
          // 401 등 인증 실패는 재시도하지 않음
          return !String(err?.message ?? '').includes('401') && count < 1
        },
    });
    
    if (isLoading) return <div className="mx-auto max-w-3xl p-6">로딩...</div>;
    if (isError || !data) {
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
        <div className="mb-3">{data.name}</div>
        <div className="mb-1 text-sm text-gray-500">이메일</div>
        <div className="mb-3">{data.email}</div>
      </div>
    </div>
  );
}