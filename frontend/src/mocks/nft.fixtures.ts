// src/mocks/nft.fixtures.ts
import type { MarketNFT } from '@/types/nftMarket';

const mockNFTs: MarketNFT[] = [
  {
    id: 'n1',
    title: 'STARLIGHT #01',
    artist_name: '아이돌A',
    author_name: 'KDUCK ENT',
    thumbnail_url: '/mock/thumb-1.png',
    total_supply: 100,
    listed_count: 18,
    created_at: '2025-09-10T12:00:00Z',
  },
  {
    id: 'n2',
    title: 'STARLIGHT #02',
    artist_name: '아이돌A',
    author_name: 'KDUCK ENT',
    thumbnail_url: '/mock/thumb-2.png',
    total_supply: 80,
    listed_count: 0,
    created_at: '2025-09-11T12:00:00Z',
  },
  {
    id: 'n3',
    title: 'OCEAN WAVE',
    artist_name: '아이돌B',
    author_name: 'KDUCK',
    thumbnail_url: '/mock/thumb-3.png',
    total_supply: 50,
    listed_count: 7,
    created_at: '2025-09-12T12:00:00Z',
  },
  {
    id: 'n4',
    title: 'CITY LIGHTS',
    artist_name: '아이돌C',
    author_name: 'KDUCK',
    thumbnail_url: '/mock/thumb-4.png',
    total_supply: 150,
    listed_count: 33,
    created_at: '2025-09-13T12:00:00Z',
  },
  {
    id: 'n5',
    title: 'NEON PULSE',
    artist_name: '아이돌D',
    author_name: 'KDUCK',
    thumbnail_url: '/mock/thumb-5.png',
    total_supply: 60,
    listed_count: 6,
    created_at: '2025-09-14T12:00:00Z',
  },
  {
    id: 'n6',
    title: 'MIDNIGHT',
    artist_name: '아이돌E',
    author_name: 'KDUCK',
    thumbnail_url: '/mock/thumb-6.png',
    total_supply: 40,
    listed_count: 2,
    created_at: '2025-09-15T12:00:00Z',
  },
];

export default mockNFTs;
