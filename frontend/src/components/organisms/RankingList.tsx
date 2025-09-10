// src/components/organisms/RankingList.tsx
import LandHeaderBar from "@/components/molecules/LandHeaderBar";
import RankingRow, { type RankingRowItem } from "@/components/molecules/RankingRow";

export default function RankingList({
  headerMiddle,
  headerRight,
  items,
  className = "",
}: {
  headerMiddle: string;        // 탭별 중간 라벨 (예: "제목\n시리얼번호" / "활동명" / "그룹명" / "사용자명")
  headerRight: string;         // "최고가" | "합계"
  items: RankingRowItem[];
  className?: string;
}) {
  return (
    <div className={`space-y-3 mt-2 ${className}`}>
      <LandHeaderBar middleLabel={headerMiddle} rightLabel={headerRight} />
      {items.map((it) => (
        <RankingRow key={`${it.rank}-${it.title}`} item={it} />
      ))}
    </div>
  );
}
