// src/components/molecules/RankingRow.tsx
import Link from "next/link";
import { RankNumber } from "@/components/atoms/RankNumber";
import Thumb from "@/components/atoms/Thumb";
import { Card } from "@/components/ui/card";
import SoboroIcon from "@/components/atoms/SoboroIcon";
import SoboroText from "@/components/atoms/SoboroText";


const COLS = "grid-cols-[72px_minmax(0,1fr)_180px]";

export type RankingRowItem = {
  rank: number;
  title: string;
  subtitle?: string;
  thumb?: string;
  value: string | number;
  href?: string;
};

export default function RankingRow({ item }: { item: RankingRowItem }) {
  const hasHref = !!item.href;

  return (
    <Card className="bg-white shadow-sm card-holo-outline kpi-glow
    transform-gpu will-change-transform
    transition-transform duration-300 ease-out
    hover:scale-105">
      <div className={`grid items-center gap-3 pr-4 grid-rows-[64px] ${COLS}`}>
        <RankNumber value={item.rank} />

        <div className="min-w-0">
          {hasHref ? (
            <Link
              href={item.href!}
              className="flex items-center gap-3 min-w-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-300 dark:focus-visible:ring-gray-600"
              aria-label={`${item.title} 상세 보기`}
            >
              <Thumb src={item.thumb} alt={item.title} />
              <div className="min-w-0">
                <div className="truncate font-medium group-hover:underline">{item.title}</div>
                {item.subtitle && (
                  <div className="truncate text-gray-600 dark:text-gray-500 text-xs">{item.subtitle}</div>
                )}
              </div>
            </Link>
          ) : (
            <div className="flex items-center gap-3 min-w-0">
              <Thumb src={item.thumb} alt={item.title} />
              <div className="min-w-0">
                <div className="truncate font-medium">{item.title}</div>
                {item.subtitle && (
                  <div className="truncate text-gray-600 dark:text-gray-500 text-xs">{item.subtitle}</div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="text-right">
          {/* <SoboroIcon value={item.value} size={50} /> */}
          <SoboroText value={item.value} />
        </div>
      </div>
    </Card>
  );
}
