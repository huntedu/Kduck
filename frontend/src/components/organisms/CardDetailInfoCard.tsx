// src/components/organisms/CardDetailInfoCard.tsx
import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getWishlistCountByCard } from "@/api/wishlist/index";
import { Card } from "@/components/ui/card";
// import { useCardPurchase } from "@/store/cardPurchase";
import { CardDetailInfoSectionProps } from "@/types/card";
import { CardDetailInfoHeader, CardDetailInfoBody } from "@/components/molecules";
import { CardNftOwnerSection } from "@/components/templates/CardNftOwnerSection";
import OfferButton from "@/components/atoms/OfferButton";
import { WishToggleButton } from "@/components/atoms/WishToggleButton";
import { useMyUserId } from '@/hooks/useMyUserId';

export function CardDetailInfoCard({ card, listings, nftOwners }: CardDetailInfoSectionProps) {
  const userId = useMyUserId();

  // 카드 ID 기준으로 위시 데이터 조회
  const { data, isLoading } = useQuery({
    queryKey: ['wishlistCount', card.cardId, userId],
    queryFn: () => getWishlistCountByCard(Number(card.cardId), userId ?? undefined),
    enabled: Number.isFinite(card.cardId) && Boolean(userId),
    staleTime: 60_000,
  });

  const wishCount = data?.wishCount ?? 0;

  return (
    <section className="rounded-xl p-8 flex flex-col gap-2 card-holo-outline h-full min-h-0">
      <CardDetailInfoHeader />

      {/* 오른쪽 상단 위시 버튼 + 위시 카운트 */}
      <div className="absolute top-8 right-8 z-50 pointer-events-auto flex flex-col items-center gap-2">
        <WishToggleButton
          cardId={Number(card.cardId)}
          userId={userId ?? undefined}
          onAuthRequired={() => { /* openLoginModal(); */ }}
          size="sm"
          variant="icon-overlay"
        />
        <span className="text-sm font-semibold text-gray-600 select-none dark:text-white">{isLoading ? "..." : wishCount}</span>
      </div>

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
    </section>
  );
}