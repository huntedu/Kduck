// src/queries/packs.ts
import { useQuery } from '@tanstack/react-query';
import { Pack } from '@/types/packMarket';


// 쿼리 키 상수화(리패치/무한스크롤 확장 대비)
export const PACKS_KEY = ['packs'];

// 목록 로드 훅: 캐싱/로딩/에러 상태를 자동 관리
export function usePacks(){
  return useQuery({
    queryKey: PACKS_KEY,
    queryFn: async ():Promise<Pack[]>=>{
      const r = await fetch('/api/packs', { cache:'no-store' });
      const j = await r.json(); return j.results as Pack[];
    },
    // 1분 동안 신선
    staleTime: 60_000,
  });
}
