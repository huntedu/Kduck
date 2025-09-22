// src/components/organisms/CardDetailInfoCard.tsx
import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
// import { useCardPurchase } from "@/store/cardPurchase";
import { Card as CardType } from "@/api/card/types";
import { CardDetailInfoHeader, CardDetailInfoBody } from "@/components/molecules";
import OfferButton from "@/components/atoms/OfferButton";


export function CardDetailInfoCard({ card }: { card: CardType }) {
  // const { openWithListing } = useCardPurchase();
  
  return (
    <Card className="p-8 flex flex-col gap-2 border border-gray-400 h-full">
      <CardDetailInfoHeader />
      <CardDetailInfoBody
        title={card.title}
        description={card.description}
        idolName={card.idolName ?? ""}
        authorName={card.authorName}
        packName={card.packName ?? ""}
      />
      <div className="mt-6">
        <label className="block text-sm font-semibold mb-2">일련번호 소유자 보기</label>
        <select className="p-2 w-full border rounded shadow-sm focus:outline-none focus:ring focus:ring-indigo-200">
          <option value="">일련번호를 선택하세요</option>
        </select>
      </div>

      <OfferButton cardId={card.cardId} className="mt-6 w-full" />
    </Card>
  );
}