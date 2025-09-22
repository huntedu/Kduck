// src/api/card/index.ts
import axiosInstance from '@/utils/axiosInstance';
import { CreateCardRequest, CardDetailResponse, CreateCardResponse, PublicCardListResponse, CardNftOwnerListResponse } from './types';
import { adaptCards } from './adapters'
import type { MarketCard } from '@/types/nftMarket'

// 공개 팩 내 카드 리스트 조회
// export async function getPublicCards(): Promise<PublicCardListResponse> {
//   const response = await axiosInstance.get('/card/public');
//   return response.data;
// }
export async function getPublicCards(): Promise<MarketCard[]> {
  const { data } = await axiosInstance.get<PublicCardListResponse>('/card/public')
  return adaptCards(data)
}

// 카드 단일 조회
export async function getCardById(cardId: number): Promise<CardDetailResponse> {
  const response = await axiosInstance.get(`/card/${cardId}`);
  return response.data;
}

// 카드 등록 (multipart/form-data)
export async function createCard(request: CreateCardRequest): Promise<CreateCardResponse> {
  const formData = new FormData();
  formData.append('meta', JSON.stringify(request.meta));
  formData.append('cover', request.cover);
  formData.append('video', request.video);
  const response = await axiosInstance.post('/card', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

// 카드에 속한 NFT 소유자 리스트 조회
export async function getCardNftOwners(cardId: number): Promise<CardNftOwnerListResponse> {
  const response = await axiosInstance.get<CardNftOwnerListResponse>(`/nfts/cards/${cardId}/owners`);
  return response.data;
}