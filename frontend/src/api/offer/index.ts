// src/api/offer/index.ts
"use client";
import { AxiosError } from 'axios';
import axiosInstance from '@/utils/axiosInstance';
import { useAuthStore } from '@/store/auth';
import { adaptOffer } from './adapters';
import type {
  Offer,
  OfferDTO,
  OfferApiError,
  OfferCreateForCard,
  OfferCreateForNft,
  OfferTarget,
} from './types';


// 서버 409 또는 payload code로 중복 판정
function toOfferApiError(e: unknown): OfferApiError {
  const ax = e as AxiosError<any>;
  const status = ax?.response?.status ?? 0;
  const serverCode: string | undefined =
    (ax?.response?.data && (ax.response.data.code || ax.response.data.error)) ||
    undefined;

  let code: OfferApiError['code'] = 'UNKNOWN';
  if (status === 401 || status === 403) code = 'UNAUTHORIZED';
  else if (status === 409 || serverCode === 'DUPLICATE_OFFER') code = 'DUPLICATE_OFFER';
  else if (status === 404) code = 'NOT_FOUND';
  else if (status === 422 || status === 400) code = 'VALIDATION';

  const err: OfferApiError = Object.assign(new Error(ax?.message || 'Offer API error'), {
    code,
    status,
    details: ax?.response?.data,
  });
  return err;
}

// 로그인 사용자 ID 조회 헬퍼
const getBuyerId = () => useAuthStore.getState().user?.userId ?? null;

// 카드 오퍼 생성: 전체 소유자에게
// export async function createOfferForCard(payload: OfferCreateForCard): Promise<Offer> {
//   try {
//     const buyerId = getBuyerId();
//     if (!buyerId) {
//       const err: OfferApiError = Object.assign(new Error('Unauthorized'), {
//         code: 'UNAUTHORIZED' as const,
//         status: 401,
//       });
//       throw err;
//     }
    
//     const body = {
//       price: payload.price,
//       cardId: payload.cardId,
//       userId: buyerId,            // 서버 스펙
//       duration: payload.duration,
//     };
//     const { data } = await axiosInstance.post<OfferDTO>('/offer/card', body);
//     return adaptOffer(data);
//   } catch (e) {
//     throw toOfferApiError(e);
//   }
// }

export async function createOfferForCard(payload: OfferCreateForCard): Promise<void> {
  const buyerId = getBuyerId();
  if (!buyerId) {
    const err: OfferApiError = Object.assign(new Error("Unauthorized"), {
      code: "UNAUTHORIZED" as const,
      status: 401,
    });
    throw err;
  }

  const body = {
    price: payload.price,
    cardId: payload.cardId,
    userId: buyerId,
    duration: payload.duration,
  };

  try {
    const res = await axiosInstance.post("/offer/card", body, { withCredentials: true });
    // 성공이면 반환값 없음
    return;
  } catch (e) {
    throw toOfferApiError(e);
  }
}

// NFT 오퍼 생성: 특정 NFT 소유자에게
export async function createOfferForNft(payload: OfferCreateForNft): Promise<Offer> {
  try {
    const buyerId = getBuyerId();
    if (!buyerId) {
      const err: OfferApiError = Object.assign(new Error('Unauthorized'), {
        code: 'UNAUTHORIZED' as const,
        status: 401,
      });
      throw err;
    }

    const body = {
      price: payload.price,
      nftId: payload.nftId,
      userId: buyerId,            // 서버 스펙
      duration: payload.duration,
    };
    const { data } = await axiosInstance.post<OfferDTO>('/offer/nft', body, { withCredentials: true });
    return adaptOffer(data);
  } catch (e) {
    if (e && typeof e === 'object' && (e as any).code) throw e as OfferApiError; // 이미 정규화됨
    throw toOfferApiError(e);
  }
}

// helper
export const isDuplicateOfferError = (e: unknown): e is OfferApiError =>
  !!e && typeof e === 'object' && (e as any).code === 'DUPLICATE_OFFER';

// 카드별 오퍼 대상(NFT 소유 목록) 조회
export async function getOfferTargetsByCard(cardId: number): Promise<OfferTarget[]> {
  try {
    const { data } = await axiosInstance.get<any[]>(
      `/nfts/cards/${cardId}/owners`
    );
    const rows = Array.isArray(data) ? data : [];

    // 중복 제거(nftId 기준) + serialNum 오름차순
    const map = new Map<number, OfferTarget>();
    for (const r of rows) {
      const nftId = Number(r.nftId);
      if (!Number.isFinite(nftId)) continue;
      if (!map.has(nftId)) {
        map.set(nftId, {
          nftId,
          cardId: Number(r.cardId),
          serial: Number(r.serialNum),
          ownerId: Number(r.ownerId),
          selectable: true,
          source: 'owners_api',
          ownerName: null,
          ownerAvatarUrl: null,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.serial - b.serial);
  } catch (e) {
    const ax = e as AxiosError;
    // 404 → 빈 배열, 그 외 재던짐
    if (ax?.response?.status === 404) return [];
    throw e;
  }
}