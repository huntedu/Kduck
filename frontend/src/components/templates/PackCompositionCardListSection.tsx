// src/components/templates/PackCompositionCardListSection.tsx
"use client";

import React from "react";
import { PackDetailCompositionCardListSection } from "@/components/organisms";
import { PackCompositionCard } from "@/types/pack";

interface PackCompositionCardListSectionTemplateProps {
  composition: PackCompositionCard[];
  packStatus: string;
}

export function PackCompositionCardListSection({ composition, packStatus }: PackCompositionCardListSectionTemplateProps) {
  return (
    <div className="container mx-auto">
      <PackDetailCompositionCardListSection composition={composition} packStatus={packStatus} />
    </div>
  );
}
