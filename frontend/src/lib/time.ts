// src/lib/time.ts: KST 헬퍼

// KST 포맷: "YYYY. MM. DD. HH:MM KST"
export function formatKst(iso?: string | null): string {
  if (!iso) return '-';
  const dt = new Date(iso);
  const s = new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false,
    timeZone: 'Asia/Seoul',
  }).format(dt);
  return `${s} KST`;
}

// D-day 문자열
export function dDayFromNow(iso?: string | null): string {
  if (!iso) return '상시';
  const DAY = 86_400_000;
  const left = new Date(iso).getTime() - Date.now();
  if (left <= 0) return 'D-Day';              // 이미 리빌됨
  const days = Math.floor(left / DAY);
  return days === 0 ? 'D-Day' : `D-${days}`;  // 당일 리빌도 D-Day
}