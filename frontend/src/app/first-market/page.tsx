// src/app/first-market/page.tsx: 1차 판매 페이지
import RevealSection from "@/components/templates/RevealSection"
import PackMarketFilterBar from "@/components/organisms/PackMarketFilterBar"
import PackGrid from "@/components/organisms/PackGrid"
import PackPurchaseDialog from "@/components/organisms/PackPurchaseDialog";
import PackPurchaseConfirm from "@/components/organisms/PackPurchaseConfirm";
import PackPurchaseOpen from "@/components/organisms/PackPurchaseOpen";
import { getPacks } from "@/api/pack";
import type { Pack, PackStatus } from "@/types/packMarket";
import { RankingHeading } from "@/components/atoms/RankingHeading";
import { LandSubtext } from "@/components/atoms/LandSubtext";
import MarketNotice from "@/components/molecules/MarketNotice";
import { copy } from "@/lexicon";


export const metadata = { title: copy.FIRST_MARKET };

export const revalidate = 0; // ISR 끄기 (항상 최신)
export const dynamic = 'force-dynamic'; // 정적 캐시 대신 SSR 강제

export default async function Page() {
  const { packs } = await getPacks('all'); // 전체 팩 목록 API 호출

  // 리빌 예정 팩 (UPCOMING)
  const revealPacks = packs.filter(p => p.status === 'UPCOMING');

  // 나머지 팩 (판매 중, 품절, 종료 등)
  const marketPacks = packs.filter(p => p.status !== 'UPCOMING');
  
  return (
    <div className="flex flex-col justify-center mx-auto w-4/5 space-y-10">
      {/* 헤더 */}
      <header className="pt-8 md:pt-12 text-center" aria-labelledby="second-market-title">
        <RankingHeading
          id="first-market-title"
          as="h1"
          className="text-holo-hero break-keep"
        >
          { copy.FIRST_MARKET }
        </RankingHeading>
        <LandSubtext className="mb-4 dark:text-white/70">
          {copy.FIRST_MARKET_DESC}
        </LandSubtext>
        <MarketNotice
          message={
            '공개된 카드팩은 즉시 구매 가능합니다\n썸네일 클릭 시 상세페이지로 이동합니다\n상세페이지에서 팩에 포함된 카드를 볼 수 있습니다\n안전한 소보로로 신뢰할 수 있는 거래를 경험하세요'
          }
        />
      </header>

      {/* 리빌 섹션 */}
      <RevealSection packs={revealPacks} />

      {/* 헤더 + 필터 바 + 공개팩 그리드 */}
      <section className="space-y-8 mt-8">
        <div className="text-center space-y-2">
          <h2 className="text-4xl font-extrabold tracking-tight inline-block text-holo-hero [-webkit-text-fill-color:transparent]">
            { copy.PUBLIC_SECTION }
          </h2>
          <p className="text-base text-muted-foreground">
            { copy.PUBLIC_SECTION_DESC }
          </p>
      </div>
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