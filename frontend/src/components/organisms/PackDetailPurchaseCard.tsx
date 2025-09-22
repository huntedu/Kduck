// src/components/organisms/PackDetailPurchaseCard.tsx
import React from "react";
import { Card } from "@/components/ui/card";
import { PackDetailPriceBlock, PackDetailSaleEndsBlock, PackDetailRemainingQuantityBlock, PackDetailPurchaseLimitBlock, PackDetailBuyButton } from "@/components/molecules";
import { PackDetailPurchaseCardProps } from "@/types/pack";

export function PackDetailPurchaseCard({
  pack,
  saleEnds,
}: PackDetailPurchaseCardProps) {
  const isSaleEnded = pack.status === "ENDED";

  return (
    <Card className="p-8 flex flex-col rounded-xl border-gradient">
      <div className="flex justify-between gap-10 pr-6">
        <div className="flex flex-col gap-y-1">
          <PackDetailPriceBlock price={pack.price} />
          <PackDetailSaleEndsBlock saleEnds={saleEnds} isSaleEnded={isSaleEnded} />
        </div>
        <div className="flex flex-col items-start gap-y-1 min-w-[180px]">
          <PackDetailRemainingQuantityBlock currentQuantity={pack.currentQuantity} quantity={pack.quantity} />
          <PackDetailPurchaseLimitBlock purchaseLimit={pack.purchaseLimit} />
        </div>
      </div>
      <PackDetailBuyButton currentQuantity={pack.currentQuantity} status={pack.status} pack={pack} />
    </Card>
  );
}