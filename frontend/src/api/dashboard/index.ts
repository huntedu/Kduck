// src/api/dashboard/index.ts
import axiosInstance from '@/utils/axiosInstance';
import type { OfferListItem } from './types';


// 받은 오퍼 조회
export async function getReceivedOffers(): Promise<OfferListItem[]> {
  const { data } = await axiosInstance.get('/offer/receive', { withCredentials: true });
  return data;
}

// 보낸 오퍼 조회
export async function getSentOffers(): Promise<OfferListItem[]> {
  const { data } = await axiosInstance.get('/offer/sent', { withCredentials: true });
  return data;
}

// 액션
// 오퍼 승인
export async function acceptOffer(offerId: number) {
  const { data } = await axiosInstance.post(`/offer/accept/${offerId}`);
  return data;
}

// 오퍼 거절
export async function rejectOffer(offerId: number) {
  const { data } = await axiosInstance.post(`/offer/reject/${offerId}`);
  return data;
}

// 오퍼 취소
export async function cancelOffer(offerId: number) {
  const { data } = await axiosInstance.delete(`/offer/cancel/${offerId}`);
  return data;
}