// src/components/organisms/PackDetailCompositionCardListSection.tsx
"use client";

import React from "react";
import { PackDetailCardListLabel } from "@/components/molecules";
import { PackDetailCompositionCard } from "@/components/organisms";
import { PackCompositionCard } from "@/types/pack";

interface PackDetailCompositionCardListSectionProps {
  composition: PackCompositionCard[];
}

export function PackDetailCompositionCardListSection({ composition }: PackDetailCompositionCardListSectionProps) {
  const hasScroll = composition.length > 3;

  return (
    <section className="rounded-xl border border-gray-400 p-6 mt-8">
      <PackDetailCardListLabel />
      <div
        className={`bg-gray-50 rounded-xl p-6 ${
          hasScroll ? "max-h-[414px] overflow-y-auto" : ""
        }`}
      >
        {composition.map((card) => (
          <PackDetailCompositionCard key={card.cardId} card={card} />
        ))}
      </div>
    </section>
  );
}
