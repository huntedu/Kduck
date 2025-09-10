// src/app/first-market/page.tsx: 1차 판매 페이지
import RevealSection from "@/components/templates/RevealSection"
import PackMarketFilterBar from "@/components/organisms/PackMarketFilterBar"
import PackGrid from "@/components/organisms/PackGrid"

export const metadata = { title: "1차 팩 마켓" };

export default function Page() {
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
      <RevealSection />
      <section className="space-y-8">
        <PackMarketFilterBar />
        <PackGrid />
      </section>
    </div>
  )
}