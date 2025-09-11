// src/components/organisms/PackDetailInfoSection.tsx
import React, { useState, useEffect } from "react";
import { getRemainingTime } from "@/utils/timeUtils";
import { Card } from "@/components/ui/card";
import { PackDetailThumbnailImage } from "@/components/atoms";
import { PackDetailMainInfoCard, PackDetailPurchaseCard } from "@/components/organisms";
import { PackDetailInfoSectionProps } from "@/types/pack";

export function PackDetailInfoSection(props: PackDetailInfoSectionProps) {
  const [saleEnds, setSaleEnds] = useState<string | null>(null);
  useEffect(() => {
    setSaleEnds(getRemainingTime(props.endsAt));
    const interval = setInterval(() => {
      setSaleEnds(getRemainingTime(props.endsAt));
    }, 1000);
    return () => clearInterval(interval);
  }, [props.endsAt]);

  return (
    <div className="grid lg:grid-cols-2 grid-cols-1 gap-10 items-stretch w-full">
      <Card className="p-8 flex justify-center items-center h-full min-h-[300px] lg:min-h-0">
        <PackDetailThumbnailImage src={props.thumbnailUrl} alt="NFT Pack Thumbnail" />
      </Card>
      <div className="flex flex-col gap-6 h-full">
        <PackDetailMainInfoCard
          packName={props.packName}
          description={props.description}
          company={props.company}
          saleDate={props.saleDate}
        />
        <PackDetailPurchaseCard
          price={props.price}
          saleEnds={saleEnds ?? ""}
          saleEndsAt={props.endsAt}
          stock={props.stock}
          stockMax={props.stockMax}
          purchaseLimit={props.purchaseLimit}
          onBuy={props.onBuy}
        />
      </div>
    </div>
  );
}