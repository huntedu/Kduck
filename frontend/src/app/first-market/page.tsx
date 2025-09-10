// src/app/first-market/page.tsx: 1차 판매 페이지
import RevealSection from "@/components/templates/RevealSection"
import PackMarketFilterBar from "@/components/organisms/PackMarketFilterBar"
import PackGrid from "@/components/organisms/PackGrid"
import PackPurchaseDialog from "@/components/organisms/PackPurchaseDialog";
import PackPurchaseConfirm from "@/components/organisms/PackPurchaseConfirm";
import PackPurchaseOpen from "@/components/organisms/PackPurchaseOpen";


export const metadata = { title: "1차 팩 마켓" };

export default function Page() {
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
      <RevealSection />
      <section className="space-y-8">
        <PackMarketFilterBar />
        <PackGrid />
      </section>

      {/* 구매 모달: 전역 한 번만 렌더 */}
      <PackPurchaseDialog />
      <PackPurchaseConfirm />
      <PackPurchaseOpen />      
    </div>
  )
}