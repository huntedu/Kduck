// src/app/profile/my/dashboard/page.tsx
import DashboardTabBar from '@/components/organisms/DashboardTabBar';
import ReceivedOffersPanel from '@/components/organisms/ReceivedOffersPanel';
import SentOffersPanel from '@/components/organisms/SentOffersPanel';


export default function OfferDashboardPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <section className="rounded-xl border bg-gradient-to-r from-fuchsia-500/10 to-sky-400/10 p-6">
        <h1 className="text-lg font-semibold">오퍼 대시보드</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          오퍼 수락 시 수수료가 차감됩니다. 만료된 오퍼는 자동으로 무효 처리됩니다.
        </p>
      </section>

      <DashboardTabBar active="offer" />

      <div className="grid gap-6">
        <ReceivedOffersPanel />
        <SentOffersPanel />
      </div>
    </div>
  );
};