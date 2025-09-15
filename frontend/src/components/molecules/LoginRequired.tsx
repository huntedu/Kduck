// src/components/molecules/LoginRequired.tsx
'use client';
import { LoginButton } from '@/components/molecules/LoginButton';

export function LoginRequired() {
  return (
    <div className="mx-auto max-w-3xl p-6 flex flex-col items-center justify-center min-h-[300px]">
      <h1 className="mb-3 text-2xl font-semibold">마이페이지</h1>
      <p className="text-gray-600 mb-4">로그인이 필요합니다.</p>
      <LoginButton />
    </div>
  );
}
