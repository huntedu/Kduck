// src/components/organisms/HeroHeader.tsx
import { RankingHeading } from "@/components/atoms/RankingHeading"
import { Subtext } from "@/components/atoms/Land_Subtext"
import { RouteLink } from "@/components/atoms/RouteLink"

export function HeroHeader() {
  return (
    <div className="relative z-10 text-center mb-10">
      <RankingHeading as="h1">Kduck</RankingHeading>
      <Subtext className="mb-1">팬덤 NFT 마켓플레이스</Subtext>
      <RouteLink href="/first-market">NFT 구경하러 가기↗</RouteLink>
    </div>
  )
}
