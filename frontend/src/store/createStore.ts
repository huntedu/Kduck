// src/store/createStore.ts
'use client';
import { create } from 'zustand';
import { devtools, persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

export function createZStore<T extends object>(
  initializer: (set: any, get: any) => T,
  options?: { name?: string; persist?: boolean; version?: number }
) {
  const withImmer = immer(initializer);
  if (options?.persist && options?.name) {
    return create<T>()(
      devtools(
        persist(withImmer, {
          name: options.name,
          version: options.version ?? 1,
          storage: createJSONStorage(() => localStorage),
        })
      )
    );
  }
  return create<T>()(devtools(withImmer));
}
