// src/components/organisms/PackDetailCompositionCardListSection.tsx
"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { PackDetailCardListLabel } from "@/components/molecules";
import { PackDetailCompositionCard } from "@/components/organisms";
import { PackCompositionCard } from "@/types/pack";

interface PackDetailCompositionCardListSectionProps {
  composition: PackCompositionCard[];
}

export function PackDetailCompositionCardListSection({ composition }: PackDetailCompositionCardListSectionProps) {
  const hasScroll = composition.length >= 5;

  return (
    <section className="rounded-xl border py-6 shadow-sm p-6 mt-0 border-gradient">
      <PackDetailCardListLabel />
      <div
        className={`bg-gray-50 rounded-xl p-6 ${
            hasScroll ? "max-h-[275px] overflow-y-auto custom-scrollbar" : ""
        }`}
      >
        {composition.map((card) => (
          <PackDetailCompositionCard key={card.cardId} card={card} />
        ))}
      </div>
    </section>
  );
}
