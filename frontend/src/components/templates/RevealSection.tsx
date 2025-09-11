// src/components/templates/RevealSection.tsx: 리빌 섹션
import RevealCarousel from '@/components/organisms/RevealCarousel';
import type { Pack } from '@/types/packMarket';
import packs from '@/mocks/pack.fixtures'; // ← 목데이터 직접 import


export default async function RevealSection() {
  const now = Date.now();
  const DAY = 86_400_000;

  const results = (packs as Pack[])
    .filter(p => p.starts_at) // 상시 제외
    .filter(p => {
      const t = new Date(p.starts_at!).getTime();
      return t >= now || now - t < DAY; // D-day 전 또는 D+24h
    })
    .sort((a, b) => new Date(a.starts_at!).getTime() - new Date(b.starts_at!).getTime())
    .slice(0, 12);

  return (
    <section className="space-y-6 mt-8">
      <div className="text-center space-y-2">
        <h2 className="text-4xl font-extrabold tracking-tight inline-block text-holo-hero [-webkit-text-fill-color:transparent]">리빌 섹션</h2>
        <p className="text-base text-muted-foreground">엔터사 프로모션 섹션 느낌</p>
      </div>
      <RevealCarousel items={results} />
    </section>
  );
}

// // 서버에서 목록을 받아 캐러셀에 주입
// export default async function RevealSection() {
//   const url = new URL('/api/reveals', 'http://127.0.0.1:3000'); // 절대 URL
//   const res = await fetch(url, { cache: 'no-store' });
//   if (!res.ok) throw new Error('failed to load reveals');
//   const { results } = (await res.json()) as { results: Pack[] };

//   return (
//     <section className="space-y-6">
//       <div className="text-center space-y-2">
//         <h2 className="text-4xl font-extrabold tracking-tight">리빌 섹션</h2>
//         <p className="text-base text-muted-foreground">엔터사 프로모션 섹션 느낌</p>
//       </div>
//       <RevealCarousel items={results} />
//     </section>
//   );
// }