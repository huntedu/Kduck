// src/api/offer/adapters.ts
import type { OfferDTO, Offer } from './types';

const toISO = (v?: string | null): string | null =>
  v ? new Date(v).toISOString() : null;

export function adaptOffer(dto: OfferDTO): Offer {
  return {
    id: Number(dto.id),
    type: (dto.type as any) === 'NFT' ? 'NFT' : 'CARD',
    price: typeof dto.price === 'string' ? Number(dto.price) : dto.price,
    status: (dto.status as any) as Offer['status'],
    createdAt: toISO(dto.createdAt),
    updatedAt: toISO(dto.updatedAt),
    rejectedAt: toISO(dto.rejectedAt),
    canceledAt: toISO(dto.canceledAt),
    expiredAt: toISO(dto.expiredAt),
    sellerId: dto.sellerId ?? null,
    buyerId: Number(dto.buyerId),
    nftId: dto.nftId ?? null,
    cardId: Number(dto.cardId),
  };
}
