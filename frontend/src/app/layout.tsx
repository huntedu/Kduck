// src/app/layout.tsx
import type { ReactNode } from 'react';
import Providers from './providers';
import './globals.css';
import { Toaster } from '@/components/ui/sonner';
import { Navbar } from '@/components/organisms/Navbar';

export default async function RootLayout({ children }: { children: ReactNode }) {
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
          <Navbar />
          <main className='min-h-dvh'>
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
