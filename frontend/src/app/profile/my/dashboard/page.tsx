// src/app/profile/my/dashboard/page.tsx
import DashboardTabBar from '@/components/organisms/DashboardTabBar';
import ReceivedOffersPanel from '@/components/organisms/ReceivedOffersPanel';
import SentOffersPanel from '@/components/organisms/SentOffersPanel';
import { RankingHeading } from '@/components/atoms/RankingHeading';
import { LandSubtext } from '@/components/atoms/LandSubtext';
import MarketNotice from '@/components/molecules/MarketNotice';
import { copy } from '@/lexicon';


export default function OfferDashboardPage() {
  return (
    <div className="flex flex-col mx-auto w-4/5 py-10 space-y-10">
      {/* 헤더 */}
      <header className="pt-8 md:pt-12 text-center" aria-labelledby="second-market-title">
        <RankingHeading
          id="first-market-title"
          as="h1"
          className="text-holo-hero break-keep mb-5"
        >
        오퍼 내역
        </RankingHeading>
        <LandSubtext className="mb-4 dark:text-white/70">
          {copy.OFFER_DESC}
        </LandSubtext>
        <MarketNotice
          message={copy.OFFER_NOTICE}
        />
      </header>
     
      {/* <DashboardTabBar active="offer" /> */}

      <div className="grid gap-10">
        <ReceivedOffersPanel />
        <SentOffersPanel />
      </div>
    </div>
  );
};