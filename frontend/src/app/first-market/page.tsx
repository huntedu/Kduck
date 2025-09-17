// src/app/first-market/page.tsx: 1차 판매 페이지
import RevealSection from "@/components/templates/RevealSection"
import PackMarketFilterBar from "@/components/organisms/PackMarketFilterBar"
import PackGrid from "@/components/organisms/PackGrid"
import PackPurchaseDialog from "@/components/organisms/PackPurchaseDialog";
import PackPurchaseConfirm from "@/components/organisms/PackPurchaseConfirm";
import PackPurchaseOpen from "@/components/organisms/PackPurchaseOpen";

import { getPacks } from "@/api/pack";
import type { Pack, PackStatus } from "@/types/packMarket";

export const metadata = { title: "1차 팩 마켓" };

export const revalidate = 0; // ISR 끄기 (항상 최신)
export const dynamic = 'force-dynamic'; // 정적 캐시 대신 SSR 강제

export default async function Page() {
  const { packs } = await getPacks('all'); // 전체 팩 목록 API 호출

  // 리빌 예정 팩 (UPCOMING)
  const revealPacks = packs.filter(p => p.status === 'UPCOMING');

  // 나머지 팩 (판매 중, 품절, 종료 등)
  const marketPacks = packs.filter(p => p.status !== 'UPCOMING');
  
  return (
    <div className="container mx-auto w-4/5 space-y-16">
      {/* 리빌 섹션 */}
      <RevealSection packs={revealPacks} />

      {/* 필터 바 + 팩 그리드 */}
      <section className="space-y-8">
        <PackMarketFilterBar packs={packs} />
        <PackGrid packs={marketPacks} />
      </section>

      {/* 구매 모달: 전역 한 번만 렌더 */}
      <PackPurchaseDialog />
      <PackPurchaseConfirm />
      <PackPurchaseOpen />      
    </div>
  )
}