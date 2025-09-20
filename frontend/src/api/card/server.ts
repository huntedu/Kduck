// src/api/card/server.ts: 서버 전용 fetch 함수
import type { PublicCardListResponse } from '@/api/card/types'
import { adaptCards } from '@/api/card/adapters'
import type { MarketCard } from '@/types/nftMarket'


// 서버 전용 모듈로 분리: axiosInstance(클라 전용) 혼용 시 문제 발생
export async function getAllCardsSSR(): Promise<MarketCard[]> {
  const res = await fetch('https://www.kduck.store/api/card/public', { next: { revalidate: 60 } })
  if (!res.ok) return []
  const json = (await res.json()) as PublicCardListResponse
  return adaptCards(json)
}

// export async function getPublicCards(): Promise<PublicCardListResponse> {
//   const response = await axiosInstance.get('/card/public');
//   return response.data;
// }