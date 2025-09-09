// src/components/organisms/KPISection.tsx
"use client";
import { MetricCard } from "@/components/molecules/MetricCard";
import { statsOverviewMock } from "@/mocks/stats_overview.mock";  // ← 추가

type MetricItem = { value: number | string; label: string };

type Props = { metrics?: MetricItem[] };

export function KPISection({ metrics }: Props) {
  const defaultMetrics: MetricItem[] = [
    { value: statsOverviewMock.ongoingListingsCount, label: "진행중 경매" },
    { value: statsOverviewMock.totalTradedVolume.toLocaleString(), label: "총 거래량" },
    { value: statsOverviewMock.HoldingUsersCount, label: "활성 유저" },
  ];

  const data = metrics ?? defaultMetrics;

  return (
    <div className="mx-auto flex max-w-5xl justify-center gap-6 mb-10">
      {data.map((m) => (
        <MetricCard key={m.label} value={m.value} label={m.label} />
      ))}
    </div>
  );
}
