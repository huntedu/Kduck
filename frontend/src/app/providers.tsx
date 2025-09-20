// src/app/providers.tsx
'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useAuthStore } from '@/store/auth';
import { getMe } from '@/api/user';

export default function Providers({ children }: { children: ReactNode }) {
  const queryClient = useMemo(
    () => new QueryClient({
      defaultOptions: {
        queries: {
          staleTime: 30_000,
          refetchOnWindowFocus: false,
          retry: 1,
        },
        mutations: { retry: 0 },
      },
    }),
    []
  );

  const initialized = useAuthStore(s => s.initialized);
  const hydrate = useAuthStore(s => s.hydrate);
  const reset = useAuthStore(s => s.reset);

  // 🔁 재시도 관련 상태(컴포넌트 로컬)
  const retryCountRef = useRef(0);
  const MAX_RETRIES = 3;

  useEffect(() => {
    // 이미 성공해 initialized=true면 더 이상 시도하지 않음
    if (initialized) return;

    let cancelled = false;

    const attempt = async () => {
      try {
        const me = await getMe(); // /auth/me (쿠키 필요, 401이면 throw)
        if (cancelled) return;

        if (typeof me?.userId === 'number') {
          await hydrate(me.userId); // /user/:id/summary
          retryCountRef.current = 0; // 성공 시 카운터 리셋
        } else {
          throw new Error('Invalid /auth/me response');
        }
      } catch (e) {
        if (cancelled) return;

        const n = retryCountRef.current + 1;
        if (n <= MAX_RETRIES) {
          retryCountRef.current = n;
          const backoffMs = 1000 * n; // 1s, 2s, 3s...
          setTimeout(() => { if (!cancelled) attempt(); }, backoffMs);
        } else {
          // 최대 재시도 초과 → 깨끗하게 초기화 (필요시 로그인 유도 UX)
          reset();
        }
      }
    };

    attempt();
    return () => { cancelled = true; };
  }, [initialized, hydrate, reset]);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
