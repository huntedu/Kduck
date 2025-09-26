// src/components/templates/PackDetailInfoSection.tsx
import React, { useState, useEffect } from "react";
import { getRemainingTime } from "@/utils/timeUtils";
import { Card } from "@/components/ui/card";
import { PackDetailThumbnailImage } from "@/components/atoms";
import { PackDetailMainInfoCard, PackDetailPurchaseCard } from "@/components/organisms";
import { PackCompositionCardListSection } from "@/components/templates/PackCompositionCardListSection";
import { PackDetailInfoSectionProps } from "@/types/pack";

export function PackDetailInfoSection({ pack, composition }: PackDetailInfoSectionProps & { composition: any[] }) {
  const [saleTimeLabel, setSaleTimeLabel] = useState<string>("");
  const [saleEnds, setSaleEnds] = useState<string | null>(null);

  useEffect(() => {
    let targetTime = pack.endsAt;
    let label = "판매 종료까지";
    if (pack.status === "UPCOMING") {
      targetTime = pack.startsAt;
      label = "판매 시작까지";
    }
    setSaleTimeLabel(label);
    setSaleEnds(getRemainingTime(targetTime));
    const interval = setInterval(() => {
      setSaleEnds(getRemainingTime(targetTime));
    }, 1000);
    return () => clearInterval(interval);
  }, [pack.endsAt, pack.startsAt, pack.status]);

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
          saleTimeLabel={saleTimeLabel}
        />
      </div>
    </div>
  );
}
