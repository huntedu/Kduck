// src/types/nftMarket.ts
export type UUID = string;

export type MarketNFT = {
  id: UUID;
  title: string;
  artist_name?: string | null;
  author_name?: string | null;
  thumbnail_url?: string | null;
  total_supply: number;
  listed_count: number;   // 판매 등록 개수
  created_at: string;     // 정렬용
};

// BE DTO 예시
export type NftDto = {
  cardId: number;
  title: string;
  artistName?: string | null;
  authorName?: string | null;
  thumbnailUrl?: string | null;
  totalSupply: number;
  listedCount: number;
  createdAt?: string;     // ISO
};

export function adaptNft(d: NftDto): MarketNFT {
  return {
    id: String(d.cardId),
    title: d.title,
    artist_name: d.artistName ?? null,
    author_name: d.authorName ?? null,
    thumbnail_url: d.thumbnailUrl ?? null,
    total_supply: Math.max(1, d.totalSupply ?? 1),
    listed_count: Math.max(0, d.listedCount ?? 0),
    created_at: d.createdAt ?? new Date().toISOString(),
  };
}
