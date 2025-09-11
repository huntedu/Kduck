// src/app/pack/detail/[packId]/page.tsx: 팩 상세 페이지
"use client";

import { PackDetailInfoSection } from "@/components/templates/PackDetailInfoSection";
import { PackCompositionCardListSection } from "@/components/templates/PackCompositionCardListSection";
import { PackPurchaseListSection } from "@/components/templates/PackPurchaseListSection";
import { packDetailMock } from "@/mock/packDetailMock";

export default function Page() {
  const data = packDetailMock;

  const packData = {
    thumbnailUrl: data.pack.coverImageUrl,
    packName: data.pack.name,
    description: data.pack.description,
    company: data.pack.providerName,
    saleDate: new Date(data.pack.startsAt).toLocaleDateString(),
    price: data.pack.price.toLocaleString(),
    stock: data.pack.remainingSlots,
    stockMax: data.pack.totalSlots,
    endsAt: data.pack.endsAt,
    purchaseLimit: data.pack.purchaseLimit,
    onBuy: () => alert("구매 처리 로직"),
  };

  return (
    <div className="container mx-auto px-8 py-8">
      <PackDetailInfoSection {...packData} />
      <PackCompositionCardListSection composition={data.composition} />
      <PackPurchaseListSection orders={packDetailMock.orders.items} />
    </div>
  );
}