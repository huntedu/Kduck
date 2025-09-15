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
        {/* API 변수명에 맞춰 thumbnailUrl 대신 coverImageUrl 사용 */}
        <PackDetailThumbnailImage src={props.coverImageUrl} alt="NFT Pack Thumbnail" />
      </Card>
      <div className="flex flex-col gap-6 h-full">
        {/* packName → name, company → providerName 등 API명과 동일하게 변경 */}
        <PackDetailMainInfoCard
          packName={props.name}
          description={props.description}
          providerName={props.providerName}
          saleDate={props.startsAt ? new Date(props.startsAt).toLocaleDateString() : ""}
        />
        <PackDetailPurchaseCard
          price={props.price}
          saleEnds={saleEnds ?? ""}
          endsAt={props.endsAt}
          remainingSlots={props.remainingSlots}
          totalSlots={props.totalSlots}
          purchaseLimit={props.purchaseLimit}
          onBuy={props.onBuy}
          status={props.status}
        />
      </div>
    </div>
  );
}
