// src/queries/nfts.ts
import { useQuery } from '@tanstack/react-query';
import mockNFTs from '@/mocks/nft.fixtures';
import type { MarketNFT, NftDto } from '@/types/nftMarket';
import { adaptNft } from '@/types/nftMarket';

export const NFTS_KEY = ['nfts'];

export function useNFTs() {
  return useQuery({
    queryKey: NFTS_KEY,
    queryFn: async (): Promise<MarketNFT[]> => {
      try {
        const r = await fetch('/api/nfts', { cache: 'no-store' });
        if (!r.ok) throw new Error('nfts non-200');
        const j = await r.json();
        const list = (j.results ?? j ?? []) as NftDto[];
        return list.map(adaptNft);
      } catch {
        return mockNFTs;
      }
    },
    staleTime: 60_000,
  });
}
