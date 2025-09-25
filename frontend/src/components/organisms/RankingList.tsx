// src/components/organisms/RankingList.tsx
import { useState } from "react";
import LandHeaderBar from "@/components/molecules/LandHeaderBar";
import RankingRow, { type RankingRowItem } from "@/components/molecules/RankingRow";
import { Button } from "@/components/ui/button";

export default function RankingList({
  headerMiddle,
  headerRight,
  items,
  pageSize = 5,
  className = "",
}: {
  headerMiddle: string;        // 탭별 중간 라벨 (예: "제목\n시리얼번호" / "활동명" / "그룹명" / "사용자명")
  headerRight: string;         // "최고가" | "합계"
  items: RankingRowItem[];
  pageSize?: number;           // 한 번에 보여줄 항목 수
  className?: string;
}) {

  const [visibleCount, setVisibleCount] = useState(pageSize);
  const visibleItems = items.slice(0, visibleCount);
  const canLoadMore = visibleCount < items.length;
  const start = visibleCount + 1;
  const end = Math.min(visibleCount + pageSize, items.length);
  const rankLabel =  `${start}위 ~ ${end}위 더 보기`

  return (
    <div className={`space-y-3 mt-2 ${className}`}>
      <LandHeaderBar middleLabel={headerMiddle} rightLabel={headerRight} />
      {visibleItems.map((it) => (
        <RankingRow key={`${it.rank}-${it.title}`} item={it} />
      ))}

      {canLoadMore && (
        <div className="flex justify-center">
          <Button
            variant={"outline"}
            className="btn-holo-fill mt-4"
            onClick={() => setVisibleCount((count) => count + pageSize)}
            aria-label="랭킹 더 보기"
          > 
            {rankLabel}
          </Button>
        </div>
      )}

    </div>
  );
}
