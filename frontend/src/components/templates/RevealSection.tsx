// src/components/templates/RevealSection.tsx: 리빌 섹션
import { headers } from 'next/headers';
import RevealCarousel from '@/components/organisms/RevealCarousel';
import type { Pack } from '@/types/packMarket';


// 서버에서 목록을 받아 캐러셀에 주입
export default async function RevealSection() {
  const h = await headers();
  const base = `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`;
  const res = await fetch(`${base}/api/reveals`, { cache: 'no-store' });
  const { results } = (await res.json()) as { results: Pack[] };

  return (
    <section className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-4xl font-extrabold tracking-tight">리빌 섹션</h2>
        <p className="text-base text-muted-foreground">엔터사 프로모션 섹션 느낌</p>
      </div>
      <RevealCarousel items={results} />
    </section>
  );
}