// src/app/page.tsx: 랜딩 페이지
import HeroSection from "@/components/templates/HeroSection"
import RankingSection from "@/components/templates/RankingSection"

export default function Home() {
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <h1>"랜딩 페이지"</h1>
      <div>
        <h3>Hero Section - templates</h3>
        <HeroSection></HeroSection>
      </div>
      <div>
        <h3>Ranking Section - templates</h3>
        <RankingSection></RankingSection>
      </div>
    </div>
  )
}
