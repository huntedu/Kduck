// src/components/organisms/PackDetailMainInfoCard.tsx
import React from "react";
import { Card } from "@/components/ui/card";
import { PackDetailInfoHeader, PackDetailInfoBody } from "@/components/molecules";
import { PackDetailInfoSectionProps } from "@/types/pack";

export function PackDetailMainInfoCard({ packName, description, company, saleDate }: Pick<PackDetailInfoSectionProps, 'packName' | 'description' | 'company' | 'saleDate'>) {
  return (
    <Card className="p-8 flex flex-col gap-2 border border-gray-400 h-full">
      <PackDetailInfoHeader />
      <PackDetailInfoBody {...{ packName, description, company, saleDate }} />
    </Card>
  );
}