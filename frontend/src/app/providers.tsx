// src/app/providers.tsx
'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useAuthStore } from '@/store/auth';
import { getMe } from '@/api/user';

export default function Providers({ children }: { children: ReactNode }) {
  const qc = useMemo(() => new QueryClient(), []);
  const initialized = useAuthStore(s => s.initialized);
  const setUser = useAuthStore(s => s.setUser)
  const setInitialized = useAuthStore(s => s.setInitialized)
  const reset = useAuthStore(s => s.reset);

  const ranRef = useRef(false);

  useEffect(() => {
    // 이미 성공해 initialized=true면 더 이상 시도하지 않음
    if (initialized || ranRef.current) return;
    ranRef.current = true;

    let cancelled = false;

    (async () => {
      try {
        const me = await getMe(); // /auth/me (쿠키 필요, 401이면 throw)
        if (cancelled) return;
        setUser(me);
        setInitialized(true);
      } catch {
        if (!cancelled) reset();
      }
    })();

    return () => { cancelled = true; };
  }, [initialized, setUser, setInitialized, reset]);

  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}
