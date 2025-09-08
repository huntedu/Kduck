// src/app/first-market/page.tsx: 1차 판매 페이지
import RevealSection from "@/components/templates/RevealSection"
import PackListSection from "@/components/templates/PackListSection"

export default function Page() {
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <h1>"1차 판매 페이지"</h1>
      <div>
        <h3>Reveal Section - templates</h3>
        <RevealSection></RevealSection>
      </div>
      <div>
        <h3>All Packs Section - templates</h3>
        <PackListSection></PackListSection>
      </div>
    </div>
  )
}