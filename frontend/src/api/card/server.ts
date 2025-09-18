// src/api/card/server.ts: 서버 전용 fetch 함수
import type { CardListResponse } from '@/api/card/types'
import { adaptCards } from '@/api/card/adapters'
import type { MarketCard } from '@/types/nftMarket'


// 서버 전용 모듈로 분리: axiosInstance(클라 전용) 혼용 시 문제 발생
export async function getAllCardsSSR(): Promise<MarketCard[]> {
  const res = await fetch('https://www.kduck.store/api/card', { next: { revalidate: 60 } })
  if (!res.ok) return []
  const json = (await res.json()) as CardListResponse
  return adaptCards(json)
}
