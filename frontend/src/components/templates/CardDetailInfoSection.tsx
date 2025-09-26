// src/components/templates/CardDetailInfoSection.tsx
import React from "react";
import { Card } from "@/components/ui/card";
import { PackDetailThumbnailImage } from "@/components/atoms";
import { CardDetailInfoCard } from "@/components/organisms";
import { CardDetailInfoSectionProps } from "@/types/card";

export function CardDetailInfoSection({ card, listings, nftOwners }: CardDetailInfoSectionProps) {
  return (
    <div className="grid lg:grid-cols-[1fr_1fr] grid-cols-1 gap-10 items-stretch w-full h-full min-h-0">
      <Card className="p-6 flex justify-center items-center h-full min-h-0 dark:border-gray-500"> {/* 테두리 : border-gray-400 */}
        <PackDetailThumbnailImage
          videoUrl={card.videoUrl} // videoUrl 전달
          src={card.imgUrl ?? '/placeholder.png'} // 이미지도 선택적으로 전달
          alt="NFT Card Thumbnail"
        />
      </Card>
      <div className="flex flex-col h-full min-h-0">
        <CardDetailInfoCard card={card} listings={listings} nftOwners={nftOwners}/>
      </div>
    </div>
  );
}
