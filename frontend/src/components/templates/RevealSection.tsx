// src/components/templates/RevealSection.tsx: 리빌 섹션
import React from 'react';
import RevealCarousel from '@/components/organisms/RevealCarousel';
import type { RevealSectionProps } from '@/types/packMarket';
import { RankingHeading } from '@/components/atoms/RankingHeading';
import { copy } from '@/lexicon';


export default function RevealSection({ packs }: RevealSectionProps) {
  return (
    <section className="space-y-6 mt-8">
      <div className="text-center space-y-2">
        <h2 className="text-4xl font-extrabold tracking-tight inline-block text-holo-hero [-webkit-text-fill-color:transparent]">
          { copy.UPCOMING_SECTION }
        </h2>
        <p className="text-base text-muted-foreground">
          { copy.UPCOMING_SECTION_DESC }
        </p>
      </div>
      <RevealCarousel items={packs} />
    </section>
  );
}