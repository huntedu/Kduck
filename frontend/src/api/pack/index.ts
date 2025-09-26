// src/api/pack/index.ts
import axiosInstance from '@/utils/axiosInstance';
import {
  PackListResponse,
  PackDetailResponse,
  CreatePackRequest,
  CreatePackResponse,
  PackOpenResponse,
  PackCountInfo,
} from './types';


// 팩 조회 (status, limit)
export async function getPacks(status: string = '', limit: number = 10): Promise<PackListResponse> {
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

// 팩 오픈
export async function openPack(params: {
  packId: number;
  userId: number;          // BE 요구: 쿼리로 전달
  quantity: number;
  idempotencyKey?: string;   // 서버 철자 그대로
}): Promise<PackOpenResponse> {
  const { packId, userId, quantity, idempotencyKey } = params;
  const idem = idempotencyKey ?? crypto.randomUUID();

  // axiosInstance가 baseURL에 '/api'를 포함한다고 가정하여 경로는 '/pack/...'
  const url = `/pack/${packId}/open?userId=${userId}`;

  const { data } = await axiosInstance.post<PackOpenResponse>(url, {
    quantity,
    idempotencyKey: idem,
  });

  // orderedAt/ord erdAt 정규화(선택)
  // if (!data.orderedAt && (data as any).orderdAt) {
  //   (data as any).orderedAt = (data as any).orderdAt;
  // }
  return data;
}

// 팩 잔여 한도 조회
export async function getPackCount(packId: number): Promise<PackCountInfo> {
  const { data } = await axiosInstance.get(`/pack/count/${packId}`);        
  return {                                                                  
    packId: Number(data.packId),
    userId: Number(data.userId),
    perWalletLimit: Number(data.perWalletLimit),
    purchasedCount: Number(data.purchasedCount),
    remainingCount: Math.max(0, Number(data.remainingCount)), // 음수 방지
  };                                                                         
}   