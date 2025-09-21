// src/api/selling/index.ts
import axiosInstance from '@/utils/axiosInstance';
import type { BuyListingRequest, CancelListingRequest, CreateListingRequest, CreateListingResponse, ListingsResponse, NftListingsResponse, CardListingsResponse } from './types';

// 판매 등록
export async function createListing(body: CreateListingRequest): Promise<CreateListingResponse> {
  const { data } = await axiosInstance.post('/api/listings', body, { withCredentials: true });
  return data;
}

// 판매 목록 조회
export async function getListings(): Promise<ListingsResponse> {
  const { data } = await axiosInstance.get('/api/listings', { withCredentials: true });
  return data;
}

// NFT별 고정가 활성 판매 내역 조회
export async function getNftListings(nftId: number): Promise<NftListingsResponse> {
  const { data } = await axiosInstance.get(`/api/listings/nfts/${nftId}`, { withCredentials: true });
  return data;
}

// Card별 고정가 활성 판매 내역 조회
export async function getCardListings(cardId: number): Promise<CardListingsResponse> {
  const { data } = await axiosInstance.get(`/api/listings/cards/${cardId}`, { withCredentials: true });
  return data;
}

// 구매
export async function buyListing(listingId: number, body: BuyListingRequest): Promise<void> {
  await axiosInstance.post(`/api/listings/${listingId}/buy`, body, { withCredentials: true });
}

// 판매 취소
export async function cancelListing(listingId: number, body: CancelListingRequest): Promise<void> {
  await axiosInstance.delete(`/api/listings/${listingId}`, {
    withCredentials: true,
    data: body,
  });
}