// src/types/packMarket.ts: 1차 마켓

export type UUID = string;

export type PackStatus = 'ONSALE'|'SOLDOUT'|'SCHEDULED';

export function adaptPack(dto: PackDto): Pack {
  const now = Date.now();
  const starts = dto.startsAt ? new Date(dto.startsAt).getTime() : 0;
  const ends = dto.endsAt ? new Date(dto.endsAt).getTime() : Number.POSITIVE_INFINITY;

  let status: PackStatus = 'ONSALE';
  if (dto.currentQuantity <= 0 || now > ends) status = 'SOLDOUT';
  else if (now < starts) status = 'SCHEDULED';

  return {
    id: String(dto.packId),
    title: dto.title,
    providerName: dto.providerName,
    price: String(dto.price),
    slots: dto.quantity,
    remaining: dto.currentQuantity,
    cover_image_url: dto.coverImageUrl,
    created_at: dto.startsAt ?? new Date().toISOString(), // 정렬 용
    starts_at: dto.startsAt ?? null,
    status,
  };
}

export interface Pack {
  id: UUID; 
  title: string; 
  providerName: string;
  price: string; 
  slots: number; 
  remaining: number;
  cover_image_url?: string | null;
  created_at: string; 
  starts_at?: string | null; 
  status: PackStatus;
}

// BE DTO
export interface PackDto {
  packId: number;
  title: string;
  providerName: string;
  price: number;
  startsAt: string;   // ISO
  endsAt: string;     // ISO
  currentQuantity: number;
  quantity: number;
  coverImageUrl: string;
}

// 상세 DTO(미사용이면 보류)
export interface PackDetailDto {
  pack: PackDto;
  composition: Array<{
    cardId: number;
    cardTitle: string;
    artistName: string;
    cardCoverImageUrl: string;
    quantity: number;
    currentQuantity: number;
  }>;
  orders: { items: Array<{
    orderId: number;
    buyerId: number;
    buyerName: string;
    buyerProfileImageUrl: string;
    nftSerialNumber: string;
    purchasedAt: string;
  }>};
}