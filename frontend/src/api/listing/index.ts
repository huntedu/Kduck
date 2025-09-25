// src/api/listing/index.ts
import axiosInstance from '@/utils/axiosInstance';
import { PurchaseResponse, PurchaseRequest, ListingDetail } from './types';
import { Listing } from '@/api/card/types';

// 판매 취소 API
export async function cancelListing(listingId: number, sellerId: number): Promise<void> {
  await axiosInstance.delete(`/listings/${listingId}`, { data: { sellerId } });
}

// 구매 API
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

// 단일 리스팅 조회 API
export async function getListingById(listingId: number): Promise<Listing> {
  const response = await axiosInstance.get(`/listings/${listingId}`);
  return response.data;
}