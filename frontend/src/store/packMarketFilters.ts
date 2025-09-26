// src/store/packMarketFilters.ts
import { create } from 'zustand';


export type SortKey='latest'| 'oldest' | 'price_desc'|'price_asc';

export type SaleFilter='all'|'onsale'|'soldout'|'ended';

type S = { q:string; provider:string|null; sort:SortKey; sale:SaleFilter };
type A = { 
  setQ:(v:string)=>void; 
  setProvider:(v:string|null)=>void; 
  setSort:(v:SortKey)=>void; 
  setSale:(v:SaleFilter)=>void; 
  reset:()=>void
};

// 전역 필터 상태(클라 전용). 간단하므로 미들웨어 없이 사용.
export const useMarketFilters = create<S & A>((set)=>({
  q:'', provider:null, sort:'latest', sale:'all',
  setQ:(q)=>set({q}), setProvider:(p)=>set({provider:p}),
  setSort:(s)=>set({sort:s}), setSale:(s)=>set({sale:s}),
  reset:()=>set({q:'',provider:null,sort:'latest',sale:'all'}),
}));
