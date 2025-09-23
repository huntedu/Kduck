// src/components/templates/PackDetailInfoSection.tsx
import React, { useState, useEffect } from "react";
import { getRemainingTime } from "@/utils/timeUtils";
import { Card } from "@/components/ui/card";
import { PackDetailThumbnailImage } from "@/components/atoms";
import { PackDetailMainInfoCard, PackDetailPurchaseCard } from "@/components/organisms";
import { PackCompositionCardListSection } from "@/components/templates/PackCompositionCardListSection";
import { PackDetailInfoSectionProps } from "@/types/pack";

export function PackDetailInfoSection({ pack, composition }: PackDetailInfoSectionProps & { composition: any[] }) {
  const [saleEnds, setSaleEnds] = useState<string | null>(null);

  useEffect(() => {
    setSaleEnds(getRemainingTime(pack.endsAt));
    const interval = setInterval(() => {
      setSaleEnds(getRemainingTime(pack.endsAt));
    }, 1000);
    return () => clearInterval(interval);
  }, [pack.endsAt]);

  return (
    <div className="grid lg:grid-cols-2 grid-cols-1 gap-10 items-stretch w-full">
      <Card className="p-4 flex justify-center items-center h-full min-h-[300px] lg:min-h-0">
        <PackDetailThumbnailImage src={pack.coverImageUrl} alt="NFT Pack Thumbnail" />
      </Card>
      <div className="flex flex-col h-full justify-between gap-2">
        <PackDetailMainInfoCard
          title={pack.title}
          description={pack.description}
          providerName={pack.providerName}
          saleDate={pack.startsAt ? new Date(pack.startsAt).toLocaleDateString() : ""}
        />
        <PackCompositionCardListSection composition={composition} packStatus={pack.status} />
        <PackDetailPurchaseCard
          pack={pack}
          saleEnds={saleEnds ?? ""}
        />
      </div>
    </div>
  );
}
