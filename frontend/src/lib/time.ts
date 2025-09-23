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

// 오퍼 잔여 시간 유틸
/** 만료 여부 */
export function isExpired(iso?: string | null): boolean {
  if (!iso) return false;
  return new Date(iso).getTime() <= Date.now();
}

/** 남은 시간 포맷: "10일 8시간 11분 32초" (0 이하면 "만료") */
export function formatRemain(iso?: string | null): string {
  if (!iso) return '-';
  let ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return '만료';
  const S = 1000, M = 60 * S, H = 60 * M, D = 24 * H;

  const d = Math.floor(ms / D); ms -= d * D;
  const h = Math.floor(ms / H); ms -= h * H;
  const m = Math.floor(ms / M); ms -= m * M;
  const s = Math.floor(ms / S);

  return `${d}일 ${h}시간 ${m}분 ${s}초`;
}


export const expiresAtFromDays = (days: 7|14|30) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();