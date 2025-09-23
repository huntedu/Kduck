// src/components/organisms/PackDetailMainInfoCard.tsx
import React from "react";
import { Card } from "@/components/ui/card";
import { PackDetailInfoHeader, PackDetailInfoBody } from "@/components/molecules";
import { PackDetailMainInfoCardProps } from "@/types/pack";

export function PackDetailMainInfoCard({ title, description, providerName, saleDate }: PackDetailMainInfoCardProps) {
  return (
    <Card className="p-8 flex flex-col gap-2 card-holo-outline">
      <PackDetailInfoHeader />
      <PackDetailInfoBody
        title={title}
        description={description}
        providerName={providerName}
        saleDate={saleDate}
      />
    </Card>
  );
}