// src/api/selling/index.ts
import axiosInstance from '@/utils/axiosInstance';
import axios from 'axios';
import type {
  Listing,
  CreateListingRequest,
  BuyListingRequest,
  CancelListingRequest,
} from './types';


/**
 * 리스팅 생성 (판매 등록)
 * POST /listings
 */
export async function createListing(payload: CreateListingRequest): Promise<void> {
  await axiosInstance.post('/listings', payload, { withCredentials: true });
}

/**
 * 활성 리스팅 전체 조회
 * GET /listings
 */
export async function getListings(): Promise<Listing[]> {
  const { data } = await axiosInstance.get<Listing[]>('/listings', { withCredentials: true });
  return data;
}

/**
 * 카드 ID로 리스팅 조회 (카드당 단일 리스팅이면 단건, 여러개면 서버 스펙에 맞춰 변형)
 * GET /listings/cards/{cardId}
 */
export async function getListingByCardId(cardId: number): Promise<Listing> {
  const { data } = await axiosInstance.get<Listing>(`/listings/cards/${cardId}`, {
    withCredentials: true,
  });
  return data;
}

/**
 * NFT ID로 활성 리스팅 조회
 * GET /listings/nfts/{nftId}
 */
export async function getListingByNftId(nftId: number): Promise<Listing | null> {
  try {
    const { data } = await axiosInstance.get<Listing[]>(
      `/listings/nfts/${nftId}`,
      { withCredentials: true }
    );

    if (Array.isArray(data) && data.length > 0) {
      return data[0];
    }
    return null;
  } catch (e) {
    if (axios.isAxiosError(e) && (e.response?.status === 404 || e.response?.status === 204)) {
      return null; // 없는 경우
    }
    throw e;
  }
}

/**
 * 리스팅 구매
 * POST /listings/{listingId}/buy
 */
export async function buyListing(listingId: number, payload: BuyListingRequest): Promise<void> {
  await axiosInstance.post(`/listings/${listingId}/buy`, payload, { withCredentials: true });
}

/**
 * 리스팅 취소
 * DELETE /listings/{listingId}
 */
export async function cancelListing(
  listingId: number,
  payload: CancelListingRequest,
): Promise<void> {
  await axiosInstance.delete(`/listings/${listingId}`, {
    data: payload,                 // DELETE 본문
    withCredentials: true,
  });
}

export * from './types';