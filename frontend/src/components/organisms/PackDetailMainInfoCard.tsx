// src/components/organisms/PackDetailMainInfoCard.tsx
import React from "react";
import { Card } from "@/components/ui/card";
import { PackDetailInfoHeader, PackDetailInfoBody } from "@/components/molecules";
import { PackDetailMainInfoCardProps } from "@/types/pack";

export function PackDetailMainInfoCard({ packName, description, providerName, saleDate }: PackDetailMainInfoCardProps) {
  return (
    <Card className="p-8 flex flex-col gap-2 border border-gray-400 h-full">
      <PackDetailInfoHeader />
      <PackDetailInfoBody
        packName={packName}          // 내부 컴포넌트엔 packName prop 전달
        description={description}
        providerName={providerName}   // 내부 prop: company
        saleDate={saleDate}
      />
    </Card>
  );
}