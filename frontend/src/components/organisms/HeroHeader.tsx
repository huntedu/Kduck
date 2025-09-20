// src/components/organisms/HeroHeader.tsx
import { RankingHeading } from "@/components/atoms/RankingHeading"
import { LandSubtext } from "@/components/atoms/LandSubtext"
import { RouteLink } from "@/components/atoms/RouteLink"

export function HeroHeader() {
  return (
    <div className="relative z-10 text-center mb-10">
      <RankingHeading 
        as="h1"
        className="text-holo-hero"
      >
        Kduck
      </RankingHeading>
      <LandSubtext className="mb-1 text-holo-hero">K-POP 팬을 위한 NFT 마켓플레이스</LandSubtext>
      {/* <RouteLink href="/first-market">NFT 구경하러 가기↗</RouteLink> */}
    </div>
  )
}
