// ✅ new file: src/hooks/usePackCount.ts
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getPackCount } from '@/api/pack';
import type { Pack } from '@/types/packMarket';


// 팩 잔여 한도 조회 훅
export function usePackCount(packId?: number) {
  const enabled = Number.isFinite(packId);
  return useQuery({
    queryKey: ['pack', 'count', packId],
    queryFn: () => getPackCount(packId as number),
    enabled,                                                     
    staleTime: 3000,                                             
    gcTime: 60_000,                                              
    refetchOnWindowFocus: false,                                 
    retry: false,                                                
  });                                                            
}                                                                

// 팩 잔여 한도 사전 조회(팩 선택 직후, 모달 오픈 전)
export function prefetchPackCount(                               
  qc: ReturnType<typeof useQueryClient>,                         
  pack?: Pick<Pack, 'packId'>,                                   
) {                                                              
  if (!pack?.packId) return;                                     
  return qc.prefetchQuery({                                      
    queryKey: ['pack', 'count', pack.packId],                    
    queryFn: () => getPackCount(pack.packId),                    
    staleTime: 3000,                                             
  });                                                            
}                                                                
