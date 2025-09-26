// src/app/profile/my/dashboard/page.tsx
import DashboardTabBar from '@/components/organisms/DashboardTabBar';
import ReceivedOffersPanel from '@/components/organisms/ReceivedOffersPanel';
import SentOffersPanel from '@/components/organisms/SentOffersPanel';
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";


export default function OfferDashboardPage() {
  return (
    <div className="mx-auto w-4/5 py-10 space-y-8">
      <h2 className="text-4xl text-center space-y-2 font-extrabold tracking-tight text-holo-hero [-webkit-text-fill-color:transparent]">오퍼 내역</h2>
      <div className="mx-auto w-full">
        <Alert className="block bg-white/10 backdrop-blur px-3 py-5 text-center border-gradient">
          <AlertTitle className="text-lg font-semibold dark:text-white/90 pb-3">거래/오퍼 시스템 안내 사항</AlertTitle>
          <AlertDescription className="!justify-items-center !text-center text-sm text-neutral-900 dark:text-neutral-300 leading-relaxed break-keep">
            오퍼 수락 시 수수료가 차감되고 자동 정산됩니다
            <br />
            거래 완료 시 수수료의 일부는 아티스트의 수익으로 귀속됩니다
            <br />
            안전한 소보로로 신뢰할 수 있는 거래를 경험하세요
          </AlertDescription>
        </Alert>
      </div>

      {/* <DashboardTabBar active="offer" /> */}

      <div className="grid gap-10">
        <ReceivedOffersPanel />
        <SentOffersPanel />
      </div>
    </div>
  );
};