// src/components/templates/CardDetailInfoSection.tsx
import React from "react";
import { Card } from "@/components/ui/card";
import { PackDetailThumbnailImage } from "@/components/atoms";
import { CardDetailInfoCard } from "@/components/organisms";
import { Card as CardType } from "@/api/card/types";

export function CardDetailInfoSection({ card }: { card: CardType }) {
  return (
    <div className="grid lg:grid-cols-2 grid-cols-1 gap-10 items-stretch w-full">
      <Card className="p-8 flex justify-center items-center h-full min-h-[300px] lg:min-h-0]"> {/* 테두리 : border-gray-400 */}
        <PackDetailThumbnailImage src={card.imgUrl ?? '/placeholder.png'} alt="NFT Card Thumbnail" />
      </Card>
      <div className="flex flex-col gap-6 h-full">
        <CardDetailInfoCard card={card} />
      </div>
    </div>
  );
}
