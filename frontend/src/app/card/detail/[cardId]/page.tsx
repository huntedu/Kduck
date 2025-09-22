// src/app/card/detail/[cardId]/page.tsx: 카드 상세 페이지
"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getCardById, getCardNftOwners } from "@/api/card";
import { CardDetailResponse, CardNftOwnerListResponse } from "@/api/card/types";
import { cardDetailMock } from "@/mocks/cardDetail";  // Mock 데이터 임포트
import type { Listing } from "@/api/card/types";

import { CardDetailInfoSection } from "@/components/templates/CardDetailInfoSection";
import { CardListingListSection } from "@/components/templates/CardListingListSection";
import { CardTopTransactionSection } from "@/components/templates/CardTopTransactionSection";

import CardPurchaseDialog from "@/components/organisms/CardPurchaseDialog";

import CardOfferDialog from "@/components/organisms/CardOfferDialog";


export default function Page() {
  const { cardId } = useParams();

  // Mock 데이터 사용
  // const { data: cardDetailData, isLoading: loadingCard, error: errorCard } = useQuery({
  //   queryKey: ["cardDetail", cardId],
  //   queryFn: () => Promise.resolve(cardDetailMock),
  //   enabled: !!cardId,
  // });

  const { data: cardDetailData, isLoading: loadingCard, error: errorCard } = useQuery<CardDetailResponse>({
    queryKey: ["cardDetail", cardId],
    queryFn: () => getCardById(Number(cardId)),
    enabled: !!cardId,
  });

  const { data: nftOwnersData, isLoading: loadingOwners, error: errorOwners } = useQuery<CardNftOwnerListResponse>({
    queryKey: ["cardNftOwners", cardId],
    queryFn: () => getCardNftOwners(Number(cardId)),
    enabled: !!cardId,
  });

  if (loadingCard || loadingOwners) return <div>Loading...</div>;
  if (errorCard || errorOwners) return <div>오류가 발생했습니다.</div>;
  if (!cardDetailData) return <div>데이터가 없습니다.</div>;

  return (
    <div className="container mx-auto px-8 py-8">
      {/* <CardDetailInfoSection {...cardData} />
      <CardListingListSection listings={cardListings} />
      <CardTopTransactionSection transactions={cardTransactions} /> */}

      <CardDetailInfoSection 
        listings={cardDetailData.listings} 
        card={cardDetailData.card} 
        nftOwners={nftOwnersData ?? []} 
      />
      <CardListingListSection listings={cardDetailData.listings} card={cardDetailData.card} />
      <CardTopTransactionSection transactions={cardDetailData.transactions} />
      
      {/* 구매 모달 */}
      <CardPurchaseDialog />
      {/* 구매 완료 오버레이 */}
      {/* <CardPurchaseComplete /> */}

      {/* 오퍼 모달 */}
      <CardOfferDialog />   {/* ← 페이지 당 1회 마운트 */}
    </div>
  );
}