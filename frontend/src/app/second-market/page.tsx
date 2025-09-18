// src/app/second-market/page.tsx: 2차 판매 페이지
import NFTMarketHeaderSection from "@/components/templates/NFTMarketHeaderSection";
import NFTMarketFilterBar from "@/components/organisms/NFTMarketFilterBar";
import NFTGrid from "@/components/organisms/NFTGrid";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { getAllCardsSSR } from "@/api/card/server";


export const revalidate = 60; // 60초 재검증
export const metadata = { title: "2차 NFT 카드 마켓" };

export default async function Page() {
  const qc = new QueryClient()
  await qc.prefetchQuery({ 
    queryKey: ['cards'], 
    queryFn: getAllCardsSSR, 
    staleTime: 60_000 
  })
  const state = dehydrate(qc)

  return (
    <main className="min-h-screen">
      <div className="mx-auto w-full max-w-6xl px-4 md:px-6 space-y-12">
        <NFTMarketHeaderSection />
        <HydrationBoundary state={state}>
          <section className="space-y-8">
            <NFTMarketFilterBar />
            <NFTGrid />
          </section>
        </HydrationBoundary>
      </div>
    </main>
  );
}