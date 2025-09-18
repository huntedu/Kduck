// src/api/card/adapters.ts
import type { CardListItem } from '@/api/card/types';
import type { MarketCard } from '@/types/nftMarket';

export function adaptCardToMarketCard(c: CardListItem): MarketCard {
  return {
    id: String(c.cardId),
    title: c.title ?? '',
    description: c.description ?? null,
    authorName: c.authorName ?? null,
    imgUrl: c.imgUrl ?? null,
    createdAt: c.createdAt ? new Date(c.createdAt).toISOString() : new Date().toISOString(),
  };
}

export function adaptCards(rows: CardListItem[]): MarketCard[] {
  return rows.map(adaptCardToMarketCard);
}