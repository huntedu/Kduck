// src/components/organisms/PackDetailCompositionCardListSection.tsx
"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { PackDetailCardListLabel } from "@/components/molecules";
import { PackDetailCompositionCard } from "@/components/organisms";
import { PackCompositionCard } from "@/types/pack";

interface PackDetailCompositionCardListSectionProps {
  composition: PackCompositionCard[];
  packStatus: string;
}

export function PackDetailCompositionCardListSection({ composition, packStatus }: PackDetailCompositionCardListSectionProps) {
  const hasScroll = composition.length >= 5;

  return (
    <section className="rounded-xl border py-6 shadow-sm p-6 mt-0 card-holo-outline">
      <PackDetailCardListLabel />
      <div
        className="bg-gray-50  dark:bg-black rounded-xl p-6 h-[350px] overflow-y-auto custom-scrollbar">
        {composition.map((card) => (
          <PackDetailCompositionCard key={card.cardId} card={card} packStatus={packStatus} />
        ))}
      </div>
    </section>
  );
}
