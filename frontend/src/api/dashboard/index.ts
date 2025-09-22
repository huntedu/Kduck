// src/api/dashboard/index.ts
import axiosInstance from '@/utils/axiosInstance';
import type { OfferListItem } from './types';


export async function getReceivedOffers(): Promise<OfferListItem[]> {
  const { data } = await axiosInstance.get('/offer/receive', { withCredentials: true });
  return data;
}

export async function getSentOffers(): Promise<OfferListItem[]> {
  const { data } = await axiosInstance.get('/offer/sent', { withCredentials: true });
  return data;
}

// 액션은 다음 단계에서 추가: acceptOffer, rejectOffer, cancelOffer