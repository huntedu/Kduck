// src/api/card/index.ts
import axiosInstance from '@/utils/axiosInstance';
import { CardListResponse, CreateCardRequest, CardResponse } from './types';
import { adaptCards } from './adapters'


// 카드 전체 조회
export async function getAllCardsClient() {
  const { data } = await axiosInstance.get<CardListResponse>('/card')
  return adaptCards(data) // MarketCard[]
}

// 카드 등록 (multipart/form-data)
export async function createCard(request: CreateCardRequest): Promise<CardResponse> {
  const formData = new FormData();
  formData.append('meta', JSON.stringify(request.meta));
  formData.append('cover', request.cover);
  formData.append('video', request.video);
  const response = await axiosInstance.post('/card', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}