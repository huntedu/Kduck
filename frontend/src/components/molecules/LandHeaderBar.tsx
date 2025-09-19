// src/components/molecules/LandHeaderBar.tsx
const COLS = "grid-cols-[72px_minmax(0,1fr)_180px]";

export default function LandHeaderBar({
  middleLabel,
  rightLabel,
}: {
  middleLabel: string;   // 예: "제목\n시리얼번호" / "활동명" / "그룹명" / "사용자명"
  rightLabel: string;    // 예: "최고가" / "합계"
}) {
  return (
    <div className={`ml-3 gap-9 grid items-center px-4 py-2 text-xs text-muted-foreground dark:text-gray-300 ${COLS}`}>
      <div>순위</div>
      <div className="whitespace-pre-line">{middleLabel}</div>
      <div className="text-right">{rightLabel}</div>
    </div>
  );
}
