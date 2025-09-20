// src/components/organisms/PackDetailCompositionCard.tsx
"use client";

import React from "react";
import Link from "next/link";
import { PackDetailCardThumbnail, PackDetailCardTitle, PackDetailCardArtist } from "@/components/atoms";
import { PackDetailCardRemainingQuantity } from "@/components/molecules";
import { PackCompositionCard } from "@/types/pack";

export function PackDetailCompositionCard({ card }: { card: PackCompositionCard }) {
  return (
    <div className="flex items-center justify-between border border-gray-400 rounded-xl bg-white py-4 px-6 mb-4 last:mb-0">
      <div className="flex items-center gap-4">
        <Link href={`/card/detail/${card.cardId}`}>
          <PackDetailCardThumbnail src={card.cardCoverImageUrl} alt={card.cardTitle} />
        </Link>
        <div className="flex flex-col gap-1">
          <Link href={`/card/detail/${card.cardId}`}>
            <PackDetailCardTitle title={card.cardTitle} />
          </Link>
          <PackDetailCardArtist artist={card.artistName} />
        </div>
      </div>
      <PackDetailCardRemainingQuantity current={card.currentQuantity} total={card.quantity} />
    </div>
  );
}
