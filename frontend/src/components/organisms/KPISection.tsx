// src/components/organisms/KPISection.tsx
"use client";
import { MetricCard } from "@/components/molecules/MetricCard";
import { useQuery } from '@tanstack/react-query';
import { getStatsOverview } from '@/api/kpi';


type MetricItem = { value: number | string; label: string };

type Props = { metrics?: MetricItem[] };

export function KPISection({ metrics }: Props) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['kpi'],
    queryFn: getStatsOverview,
  });

  const defaultMetrics: MetricItem[] = [
    { value: 0, label: '진행중 판매' },
    { value: 0, label: '누적 거래' },
    { value: 0, label: '활성 유저' },
  ];

  const apiMetrics: MetricItem[] =
    data
      ? [
          { value: data.listingsCount, label: '진행중 판매' },
          { value: data.transactionsCount.toLocaleString(), label: '누적 거래' },
          { value: data.usersCount, label: '활성 유저' },
        ]
      : defaultMetrics;

  const view = metrics ?? apiMetrics;

  return (
    <div className="mx-auto mb-10 flex max-w-5xl justify-center gap-6">
      {view.map((m) => (
        <MetricCard
          key={m.label}
          value={isLoading || isError ? '—' : m.value}
          label={m.label}
        />
      ))}
    </div>
  );
}
