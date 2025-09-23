// src/api/offer/adapters.ts
import type { OfferDTO, Offer, OfferStatus, OfferType } from './types';


const toISO = (v?: string | null): string | null => {
  if (!v) return null;
  const d = new Date(v);
  return Number.isFinite(d.getTime()) ? d.toISOString() : null;
};

const n = (v: unknown) => {
  if (v == null) return null;
  const num = Number(v);
  return Number.isFinite(num) ? num : null;
};

const asType = (t: unknown, hasNft: boolean, hasCard: boolean): OfferType => {
  const u = String(t ?? '').toUpperCase();
  if (u === 'NFT' || u === 'CARD') return u as OfferType;
  if (hasNft && !hasCard) return 'NFT';
  if (hasCard && !hasNft) return 'CARD';
  return 'NFT';
};

const reqNum = (v: unknown, name: string) => {
  const num = Number(v);
  if (!Number.isFinite(num)) throw new Error(`Invalid ${name}`);
  return num;
};

const asStatus = (s: unknown): OfferStatus => {
  const u = String(s ?? '').toUpperCase();
  switch (u) {
    case 'PENDING':
    case 'ACCEPTED':
    case 'REJECTED':
    case 'CANCELED':
    case 'EXPIRED':
      return u as OfferStatus;
    default:
      return 'PENDING';
  }
};

export function adaptOffer(dto: OfferDTO): Offer {
  const nftId = n(dto.nftId);
  const cardId = n((dto as any).cardId); // DTO가 없을 수도 있어 null-safe

  const priceNum = Number((dto as any).price);
  const price = Number.isFinite(priceNum) ? priceNum : 0;

  return {
    id: reqNum(dto.id, 'offer.id'),
    type: asType((dto as any).type, nftId != null, cardId != null),
    price,
    status: asStatus((dto as any).status),
    createdAt: toISO(dto.createdAt),
    updatedAt: toISO(dto.updatedAt),
    rejectedAt: toISO(dto.rejectedAt),
    canceledAt: toISO(dto.canceledAt),
    expiredAt: toISO(dto.expiredAt),
    sellerId: n(dto.sellerId),
    buyerId: reqNum((dto as any).buyerId, 'offer.buyerId'),
    nftId,
    cardId,
  };
}
