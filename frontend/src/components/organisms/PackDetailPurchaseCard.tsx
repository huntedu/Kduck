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
    <Card className="p-8 flex flex-col gap-6 rounded-xl border border-gray-400 h-full">
      <div className="flex justify-between gap-10 pb-4 pr-6">
        <div>
          <PackDetailPriceBlock price={pack.price} />
          <PackDetailSaleEndsBlock saleEnds={saleEnds} isSaleEnded={isSaleEnded} />
        </div>
        <div className="flex flex-col items-start gap-0 min-w-[180px]">
          <PackDetailRemainingQuantityBlock currentQuantity={pack.currentQuantity} quantity={pack.quantity} />
          <PackDetailPurchaseLimitBlock purchaseLimit={pack.purchaseLimit} />
        </div>
      </div>
      <PackDetailBuyButton currentQuantity={pack.currentQuantity} status={pack.status} pack={pack} />
    </Card>
  );
}