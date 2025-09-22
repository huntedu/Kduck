// src/components/organisms/CardDetailInfoCard.tsx
import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
// import { useCardPurchase } from "@/store/cardPurchase";
import { Card as CardType } from "@/api/card/types";
import { CardDetailInfoSectionProps } from "@/types/card";
import { CardDetailInfoHeader, CardDetailInfoBody } from "@/components/molecules";
import { CardNftOwnerSection } from "@/components/templates/CardNftOwnerSection";
import OfferButton from "@/components/atoms/OfferButton";


export function CardDetailInfoCard({ card, listings, nftOwners }: CardDetailInfoSectionProps) {
  // const { openWithListing } = useCardPurchase();
  
  return (
    <Card className="p-8 flex flex-col gap-2 card-holo-outline h-full min-h-0">
      <CardDetailInfoHeader />
      <CardDetailInfoBody
        title={card.title}
        description={card.description}
        idolName={card.idolName ?? ""}
        authorName={card.authorName}
        packName={card.packName ?? ""}
      />
      <br />
      <CardNftOwnerSection nftOwners={nftOwners} card={card} />
      <OfferButton cardId={card.cardId} className="mt-auto w-full" />
    </Card>
  );
}