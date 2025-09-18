// src/api/card/adapters.ts
import type { PublicCard } from '@/api/card/types';
import type { MarketCard } from '@/types/nftMarket';

export function adaptPublicCard(c: PublicCard): MarketCard {
  return {
    id: String(c.cardId),
    title: c.title ?? '',
    description: c.description ?? null,
    authorName: c.authorName ?? null,
    authorId: c.authorId ?? null,
    imgUrl: c.imgUrl ?? null,
    videoUrl: c.videoUrl ?? null,
    packName: c.packName ?? null,
    idolName: c.idolName ?? null,
    sellCount: c.sellCount ?? 0,
    revealCount: c.revealCount ?? 0,
    createdAt: c.createdAt ? new Date(c.createdAt).toISOString() : new Date().toISOString(),
  };
}

export function adaptCards(rows: PublicCard[]): MarketCard[] {
  return rows.map(adaptPublicCard);
}
