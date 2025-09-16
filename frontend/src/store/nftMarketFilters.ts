// src/store/nftMarketFilters.ts
import { create } from 'zustand';

export type NftSortKey = 'latest';

type S = { q: string; sort: NftSortKey };
type A = {
  setQ: (v: string) => void;
  setSort: (v: NftSortKey) => void;
  reset: () => void;
};

export const useNFTFilters = create<S & A>((set) => ({
  q: '',
  sort: 'latest',
  setQ: (q) => set({ q }),
  setSort: (sort) => set({ sort }),
  reset: () => set({ q: '', sort: 'latest' }),
}));
