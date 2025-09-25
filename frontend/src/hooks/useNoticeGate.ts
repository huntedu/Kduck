// src/hooks/useNoticeGate.ts
'use client';
import { useEffect, useState } from 'react';


const VERSION = 'v1';
const KEY = `site-notice:${VERSION}:dismissed`;

export function useNoticeGate() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const dismissed = typeof window !== 'undefined' && localStorage.getItem(KEY) === '1';
    if (!dismissed) setOpen(true);
  }, []);

  const dismiss = (remember = false) => {
    if (remember) localStorage.setItem(KEY, '1');
    setOpen(false);
  };

  return { open, dismiss };
}
