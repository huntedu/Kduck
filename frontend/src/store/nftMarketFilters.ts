// src/store/nftMarketFilters.ts
import { create } from 'zustand';

export type NftSortKey = 'latest';

type S = { q: string; sort: NftSortKey; author: string | null };
type A = {
  setQ: (v: string) => void;
  setSort: (v: NftSortKey) => void;
  setAuthor: (v: string | null) => void;
  reset: () => void;
};

export const useNFTFilters = create<S & A>((set) => ({
  q: '',
  sort: 'latest',
  author: null,
  setQ: (q) => set({ q }),
  setSort: () => set({ sort: 'latest' }),
  setAuthor: (author) => set({ author }),
  reset: () => set({ q: '', sort: 'latest', author: null }),
}));
