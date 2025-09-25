// src/components/templates/NFTMarketHeaderSection.tsx: 2차 마켓 헤더
import { RankingHeading } from "@/components/atoms/RankingHeading";
import { LandSubtext } from "@/components/atoms/LandSubtext";
import NFTMarketNotice from "@/components/molecules/NFTMarketNotice";
import MarketNotice from "@/components/molecules/MarketNotice";
import { copy } from "@/lexicon";


export default function NFTMarketHeaderSection() {
  return (
    <header className="pt-8 md:pt-12 text-center" aria-labelledby="second-market-title">
      <RankingHeading
        id="second-market-title"
        as="h1"
        className="text-holo-hero break-keep"
      >
        {copy.SECOND_MARKET}
      </RankingHeading>

      <LandSubtext className="mb-4 dark:text-white/70">
        {copy.SECOND_MARKET_DESC}
      </LandSubtext>

      {/* <NFTMarketNotice /> */}
      <MarketNotice 
        message={
          copy.SECOND_MARKET_NOTICE
        }
      />
    </header>
  );
}