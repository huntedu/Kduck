// src/app/providers.tsx
'use client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, useEffect, type ReactNode, useMemo } from 'react';
import { useAuthStore } from '@/store/auth';
import { getMe } from '@/api/user';

export default function Providers({ children }: { children: ReactNode }) {
  const queryClient = useMemo(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,         // 짧은 정적 데이터는 부담 줄이기
            refetchOnWindowFocus: false,
            retry: 1,
          },
          mutations: { retry: 0 },
        },
      }),
    []
  );
  const hydrateAuth = useAuthStore((s) => s.hydrate);
  const initialized = useAuthStore((s) => s.initialized);
  const resetAuth = useAuthStore((s) => s.reset); 
  
  useEffect(() => {
    if (initialized) return;

    (async () => {
      try {
        const me = await getMe();
        await hydrateAuth(me.userId);
      } catch {
        resetAuth();
      }
    })();
  }, [initialized, hydrateAuth, resetAuth]);

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}