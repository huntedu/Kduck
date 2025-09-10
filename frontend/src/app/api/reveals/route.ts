// src/app/api/reveals/route.ts
import { NextResponse } from 'next/server';
import { adaptPack, type PackDto } from '@/types/packMarket';
import packs from '@/mocks/pack.fixtures';

// 리빌 전 + 리빌 후 24h만 노출(상시는 제외)
export async function GET() {
  const now = Date.now();
  const DAY = 86_400_000;

  const results = packs
    .filter(p => p.starts_at) // 상시 제외
    .filter(p => {
      const t = new Date(p.starts_at!).getTime();
      return t >= now || now - t < DAY; // D-day 전 또는 D-day 이후 24h
    })
    .sort((a, b) => new Date(a.starts_at!).getTime() - new Date(b.starts_at!).getTime())
    .slice(0, 12);

  return NextResponse.json({ results, total: results.length });
}

// 추후 - BE 확정되면 환경변수만 설정
// const BE = process.env.NEXT_PUBLIC_BE_URL!;
// const DAY = 86_400_000;

// export async function GET() {
//   // unpublic = 리빌 전, public = 리빌 후
//   const [uRes, pRes] = await Promise.all([
//     fetch(`${BE}/pack?status=unpublic&limit=30`, { cache: 'no-store' }),
//     fetch(`${BE}/pack?status=public&limit=30`,   { cache: 'no-store' }),
//   ]);

//   const u = uRes.ok ? (await uRes.json() as { packs: PackDto[] }).packs : [];
//   const p = pRes.ok ? (await pRes.json() as { packs: PackDto[] }).packs : [];

//   const now = Date.now();
//   const recentPublic = p.filter(x => {
//     const t = new Date(x.startsAt).getTime();
//     return now - t < DAY; // 리빌 후 24h
//   });

//   const merged = [...u, ...recentPublic]
//     .sort((a,b)=> new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())
//     .slice(0, 12)  // 필요 수량
//     .map(adaptPack);

//   return NextResponse.json({ results: merged, total: merged.length });
// }
