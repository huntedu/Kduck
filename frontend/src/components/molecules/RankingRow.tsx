// src/components/molecules/RankingRow.tsx
import { RankNumber } from "@/components/atoms/RankNumber";
import Thumb from "@/components/atoms/Thumb";
import SoboroText from "@/components/atoms/SoboroText";
import { Card } from "@/components/ui/card";
import SoboroIcon from "@/components/atoms/SoboroIcon";

const COLS = "grid-cols-[72px_minmax(0,1fr)_180px]";

export type RankingRowItem = {
  rank: number;
  title: string;
  subtitle?: string;
  thumb?: string;
  value: string | number;
  // 옵션: 등락/배지 확장 필요 시 여기에 추가
};

export default function RankingRow({ item }: { item: RankingRowItem }) {
  return (
    <Card className="bg-white shadow-sm card-holo-outline kpi-glow">
      <div className={`grid items-center gap-3 pr-4 grid-rows-[64px] ${COLS}`}>
        {/* 1) 순위 */}
        <RankNumber value={item.rank} />

        {/* 2) 제목(썸네일 + 타이틀 + 서브타이틀) */}
        <div className="min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <Thumb src={item.thumb} />
            <div className="min-w-0">
              <div className="truncate font-medium text-gray-900 dark:text-gray-100">{item.title}</div>
              {item.subtitle && <div className="truncate text-gray-600 dark:text-gray-500 text-xs">{item.subtitle}</div>}
            </div>
          </div>
        </div>

        {/* 3) 값(소보로) */}
        <div className="text-right">
          {/* <SoboroText value={item.value} /> */}
          <SoboroIcon value={item.value} size={50} />
        </div>
      </div>
    </Card>
  );
}
