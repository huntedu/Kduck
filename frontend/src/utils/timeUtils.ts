// src/utils/timeUtils.ts

export function getRemainingTime(endsAt: string): string {
  const endDate = new Date(endsAt).getTime();
  const now = Date.now();
  let diff = endDate - now; // 밀리초 단위

  if (diff <= 0) return "종료";

  const seconds = Math.floor((diff / 1000) % 60);
  const minutes = Math.floor((diff / 1000 / 60) % 60);
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  return `${days}일 ${hours}시간 ${minutes}분 ${seconds}초`;
}

