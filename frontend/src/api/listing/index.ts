// src/api/listing/index.ts
import axiosInstance from '@/utils/axiosInstance';
import { 
  CreateListingRequest, CreateListingResponse, 
  PurchaseResponse, PurchaseRequest, CancelListingRequest
} from './types';


// 판매 등록
export async function createListing(body: CreateListingRequest): Promise<CreateListingResponse> {
  const { data } = await axiosInstance.post<CreateListingResponse>('/listings', body); // baseURL에 /api 가정
  return data;
}

// 판매 취소 API
export async function cancelListing(listingId: number, sellerId: number): Promise<void> {
  await axiosInstance.delete(`/listings/${listingId}`, { data: { sellerId } });
}

export async function purchaseListing(listingId: number, buyerId: number): Promise<PurchaseResponse> {
  try {
    const body: PurchaseRequest = { buyerId };
    const response = await axiosInstance.post<PurchaseResponse>(`/listings/${listingId}/buy`, body);
    return response.data;
  } catch (error) {
    // 에러 캐치 및 재처리
    throw new Error('구매 실패');
  }
}
