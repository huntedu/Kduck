// src/components/templates/RevealSection.tsx: 리빌 섹션
import React from 'react';
import RevealCarousel from '@/components/organisms/RevealCarousel';
import type { RevealSectionProps } from '@/types/packMarket';

export default function RevealSection({ packs }: RevealSectionProps) {
  return (
    <section className="space-y-6 mt-8">
      <div className="text-center space-y-2">
        <h2 className="text-4xl font-extrabold tracking-tight inline-block text-holo-hero [-webkit-text-fill-color:transparent]">리빌 섹션</h2>
        <p className="text-base text-muted-foreground">엔터사 프로모션 섹션 느낌</p>
      </div>
      <RevealCarousel items={packs} />
    </section>
  );
}