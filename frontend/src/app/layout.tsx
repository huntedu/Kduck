// src/app/layout.tsx
import type { ReactNode } from 'react';
import Providers from './providers';
import './globals.css';
import { Toaster } from '@/components/ui/sonner';


export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <Providers>
          <Toaster position='top-center' richColors />
          <h1>Navbar Section</h1>
          <main className='min-h-dvh'>
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
