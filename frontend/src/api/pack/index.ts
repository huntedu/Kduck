// src/api/pack/index.ts

import axiosInstance from '@/utils/axiosInstance';
import {
  PackSummaryResponse,
  PackDetailResponse,
  CreatePackRequest,
  CreatePackResponse,
} from './types';

// 팩 조회 (status, limit)
export async function getPacks(status: string = '', limit: number = 10): Promise<PackSummaryResponse> {
  const params = new URLSearchParams();
  if (status) params.append('status', status);
  params.append('limit', limit.toString());

  const response = await axiosInstance.get(`/pack?${params.toString()}`);
  return response.data;
}

// 팩 상세조회
export async function getPackDetail(packId: number): Promise<PackDetailResponse> {
  const response = await axiosInstance.get(`/pack/${packId}`);
  return response.data;
}

// 팩 생성 (multipart/form-data)
export async function createPack(request: CreatePackRequest): Promise<CreatePackResponse> {
  const formData = new FormData();
  formData.append('meta', JSON.stringify(request.meta));
  formData.append('cover', request.cover);

  const response = await axiosInstance.post('/pack', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}
