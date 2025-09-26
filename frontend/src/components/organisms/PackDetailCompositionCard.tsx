// src/components/organisms/PackDetailCompositionCard.tsx
"use client";

import React from "react";
import Link from "next/link";
import { PackDetailCardThumbnail, PackDetailCardTitle, PackDetailCardArtist } from "@/components/atoms";
import { PackDetailCardRemainingQuantity } from "@/components/molecules";
import { PackCompositionCard } from "@/types/pack";

interface PackCompositionCardProps {
  card: PackCompositionCard;
  packStatus: string;
}

export function PackDetailCompositionCard({ card, packStatus }: PackCompositionCardProps ) {
  const isDisabled = packStatus === 'UPCOMING';
  
  return (
    <div className="flex items-center border-gradient rounded-xl bg-white dark:bg-black py-2 px-6 mb-4 last:mb-0">
      {isDisabled ? (
        <>
          <PackDetailCardThumbnail src={card.cardCoverImageUrl} alt={card.cardTitle} />
          <div className="flex flex-col gap-1 ml-4 flex-1">
            <PackDetailCardTitle title={card.cardTitle} />
            <PackDetailCardArtist artist={card.artistName} />
            <PackDetailCardRemainingQuantity current={card.currentQuantity} total={card.quantity} />
          </div>
        </>
      ) : (
        <>
        <Link href={`/card/detail/${card.cardId}`}>
          <PackDetailCardThumbnail src={card.cardCoverImageUrl} alt={card.cardTitle} />
        </Link>
        <div className="flex flex-col gap-1 ml-4 flex-1">
          <Link href={`/card/detail/${card.cardId}`}>
            <PackDetailCardTitle title={card.cardTitle} />
          </Link>
          <PackDetailCardArtist artist={card.artistName} />
          <PackDetailCardRemainingQuantity current={card.currentQuantity} total={card.quantity} />
        </div>
        </>
      )}
    </div>
  );
}
