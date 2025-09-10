// src/app/page.tsx: 랜딩 페이지
import HeroSection from "@/components/templates/HeroSection"
import RankingSection from "@/components/templates/RankingSection"

export default function Home() {
  return (
    <div className="font-sans flex flex-col items-center min-h-screen p-8 sm:p-20">
      <div className="w-full">
        <HeroSection></HeroSection>
      </div>
      <div className="w-full">
        <RankingSection></RankingSection>
      </div>
    </div>
  )
}
