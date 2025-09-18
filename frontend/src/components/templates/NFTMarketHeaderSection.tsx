// src/components/templates/NFTMarketHeaderSection.tsx: 2차 마켓 헤더
import { RankingHeading } from "@/components/atoms/RankingHeading";
import { LandSubtext } from "@/components/atoms/LandSubtext";
import NFTMarketNotice from "@/components/molecules/NFTMarketNotice";


export default function NFTMarketHeaderSection() {
  return (
    <header className="pt-8 md:pt-12 text-center" aria-labelledby="second-market-title">
      <RankingHeading
        id="second-market-title"
        as="h1"
        className="text-holo-hero break-keep"
      >
        2차 마켓플레이스
      </RankingHeading>

      <LandSubtext className="mb-4 dark:text-white/70">
        보유 NFT를 자유롭게 거래할 수 있는 공간입니다
      </LandSubtext>

      <NFTMarketNotice />
    </header>
  );
}