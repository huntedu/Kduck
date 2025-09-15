// src/app/layout.tsx
import type { ReactNode } from 'react';
import Providers from './providers';
import './globals.css';
import { Toaster } from '@/components/ui/sonner';
import { Navbar } from '@/components/organisms/Navbar';
// 서버에서 쿠키/세션으로 userId 꺼내는 예시
// 실제 구현에 맞게 교체하세요.
import { cookies } from 'next/headers'
import { getUserSummary } from '@/api/user'
import type { UserSummary } from '@/api/user/types'

export default async function RootLayout({ children }: { children: ReactNode }) {
  const cookieStore = await cookies()
  const id = cookieStore.get('userId')?.value
  let initialUser: UserSummary | null = null
  if (id) {
    try {
      initialUser = await getUserSummary(Number(id))
    } catch {
      // 비로그인/세션만료 등은 무시
    }
  }
  return (
    <html lang="ko">
      <head>
        {/* 폰트: Pretendard Variable - dynamic subset (unicode-range) */}
        <link 
          rel="stylesheet" 
          as="style" 
          crossOrigin='anonymous' 
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.min.css" />
      </head>
      <body className="font-sans">
        <Providers>
          <Toaster position='top-center' richColors />
          <Navbar currentUser={initialUser} />
          <main className='min-h-dvh'>
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
