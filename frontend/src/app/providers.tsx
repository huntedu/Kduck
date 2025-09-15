// src/app/providers.tsx
'use client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth';

export default function Providers({ children }: { children: ReactNode }) {
  const [qc] = useState(() => new QueryClient());
  const hydrateAuth = useAuthStore((s) => s.hydrate);
  useEffect(() => {
    hydrateAuth();
  }, [hydrateAuth]);
  return (
    <QueryClientProvider client={qc}>{children}</QueryClientProvider>
  )
}