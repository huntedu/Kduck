// src/components/templates/PackCompositionCardListSection.tsx
"use client";

import React from "react";
import { PackDetailCompositionCardListSection } from "@/components/organisms";
import { PackCompositionCard } from "@/types/pack";

interface PackCompositionCardListSectionTemplateProps {
  composition: PackCompositionCard[];
}

export function PackCompositionCardListSection({ composition }: PackCompositionCardListSectionTemplateProps) {
  return (
    <div className="container mx-auto">
      <PackDetailCompositionCardListSection composition={composition} />
    </div>
  );
}
