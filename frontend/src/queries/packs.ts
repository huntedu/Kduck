// src/queries/packs.ts
import { useQuery } from '@tanstack/react-query';
import { Pack } from '@/types/packMarket';
import mockPacks from '@/mocks/pack.fixtures';


// 쿼리 키 상수화(리패치/무한스크롤 확장 대비)
export const PACKS_KEY = ['packs'];

// 목록 로드 훅: 캐싱/로딩/에러 상태를 자동 관리
export function usePacks(){
  return useQuery({
    queryKey: PACKS_KEY,
    queryFn: async (): Promise<Pack[]> => {
      // ① 우선 간단: fetch 실패하거나 200이 아니면 mock으로 대체
      try {
        const r = await fetch('/api/packs', { cache: 'no-store' });
        if (!r.ok) throw new Error('packs  non-200');
        const j = await r.json();
        return j.results as Pack[];
      } catch {
        return mockPacks as Pack[]; // ← 프로덕션 404에서도 목록 표시
      }
    },
    // 1분 동안 신선
    staleTime: 60_000,
  });
}
