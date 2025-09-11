// src/app/api/packs/route.ts: 팩 목록
import { NextResponse, NextRequest } from 'next/server';
import { adaptPack, type PackDto } from '@/types/packMarket';
import packs from '@/mocks/pack.fixtures';

export async function GET() {
  return NextResponse.json({ 
    results: packs, 
    total: packs.length 
  });
}


// api 연결시 - 클라이언트 훅은 그대로(fetch('/api/packs')). 
// 필요 시 필터바 선택값으로 ?status=public만 붙여 호출하면 됨.
// const BE = process.env.NEXT_PUBLIC_BE_URL!; // 예: https://api.example.com

// export async function GET(req: NextRequest) {
//   const url = new URL(req.url);
//   const status = url.searchParams.get('status') ?? 'public'; // public|unpublic|all
//   const limit = url.searchParams.get('limit') ?? '30';

//   const r = await fetch(`${BE}/pack?status=${status}&limit=${limit}`, { cache: 'no-store' });
//   if (!r.ok) return NextResponse.json({ results: [], total: 0 }, { status: r.status });

//   const j: { packs: PackDto[] } = await r.json();
//   const results = j.packs.map(adaptPack);
//   return NextResponse.json({ results, total: results.length });
// }
