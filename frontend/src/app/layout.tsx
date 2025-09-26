// src/app/layout.tsx
import type { ReactNode } from 'react';
import Providers from './providers';
import './globals.css';
import { Toaster } from '@/components/ui/sonner';
import { Navbar } from '@/components/organisms/Navbar';
import SiteNotice from '@/components/organisms/SiteNotice';
import type { Metadata } from 'next'


const themeInitScript = `
(function () {
  try {
    var saved = localStorage.getItem('theme');
    var dark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    var el = document.documentElement;
    el.classList[dark ? 'add' : 'remove']('dark');
    el.style.colorScheme = dark ? 'dark' : 'light';
  } catch (_) {}
})();
`;

export const metadata: Metadata = {
  title: 'Kduck | 팬덤 NFT 마켓플레이스',
  description: '내 아이돌의 NFT를 체인 속에 저장!',
  icons: {
    icon: '/kduck-favicon.png',
  },
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        {/* 폰트: Pretendard Variable - dynamic subset (unicode-range) */}
        <link 
          rel="stylesheet" 
          as="style" 
          crossOrigin='anonymous' 
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.min.css" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans">
        <Providers>
          <Toaster position='top-center' richColors />
          <Navbar />
          <main className='min-h-dvh bg-white dark:bg-black'>
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
