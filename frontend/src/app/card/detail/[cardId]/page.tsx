// src/app/card/detail/[cardId]/page.tsx: 카드 상세 페이지
"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getCardById } from "@/api/card";
import { CardDetailResponse } from "@/api/card/types";
import { cardDetailMock } from "@/mocks/cardDetail";  // Mock 데이터 임포트
import type { Listing } from "@/api/card/types";

import { CardDetailInfoSection } from "@/components/templates/CardDetailInfoSection";
import { CardListingListSection } from "@/components/templates/CardListingListSection";
import { CardTopTransactionSection } from "@/components/templates/CardTopTransactionSection";

import CardPurchaseDialog from "@/components/organisms/CardPurchaseDialog";
import CardPurchaseComplete from "@/components/organisms/CardPurchaseComplete";

import CardOfferDialog from "@/components/organisms/CardOfferDialog";


export default function Page() {
  const { cardId } = useParams();

  const { data, isLoading, error } = useQuery<CardDetailResponse>({
    queryKey: ["cardDetail", cardId],
    queryFn: () => getCardById(Number(cardId)),
    enabled: !!cardId,
  });

  // Mock 데이터 사용
  // const { data, isLoading, error } = useQuery({
  //   queryKey: ["cardDetail", cardId],
  //   queryFn: () => Promise.resolve(cardDetailMock),
  //   enabled: !!cardId,
  // });

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>오류가 발생했습니다.</div>;
  if (!data) return <div>데이터가 없습니다.</div>;

  // const cardData = {
  //   imgUrl: data.card.imgUrl ?? "",
  //   title: data.card.title,
  //   description: data.card.description,
  //   authorName: data.card.authorName,
  //   packName: data.card.packName ?? "",
  //   idolName: data.card.idolName ?? "",
  //   onOffer: () => alert("오퍼 모달 연결"),
  // };

  // const cardListings: Listing[] = data.listings.map((item): Listing => ({
  //   listingId: item.listingId,
  //   sellerId: item.sellerId,
  //   userName: item.userName,
  //   profileImageUrl: item.profileImageUrl,
  //   nftSerialNumber: item.nftSerialNumber,
  //   startsAt: item.startsAt,
  //   endsAt: item.endsAt,
  //   price: item.price,
  //   createdAt: item.createdAt,
  // }));

  // const cardTransactions = data.transactions.map((tx) => ({
  //   buyerId: tx.buyerId,
  //   profileImageUrl: tx.profileImageUrl,
  //   userName: tx.userName,
  //   nftSerialNumber: tx.nftSerialNumber,
  //   price: tx.price,
  // }));

  return (
    <div className="container mx-auto px-8 py-8">
      {/* <CardDetailInfoSection {...cardData} />
      <CardListingListSection listings={cardListings} />
      <CardTopTransactionSection transactions={cardTransactions} /> */}

  <CardDetailInfoSection card={data.card} />
  <CardListingListSection listings={data.listings} card={data.card} />
  <CardTopTransactionSection transactions={data.transactions} />
      {/* 구매 모달 */}
      <CardPurchaseDialog />
      {/* 구매 완료 오버레이 */}
      {/* <CardPurchaseComplete /> */}

      {/* 오퍼 모달 */}
      <CardOfferDialog />   {/* ← 페이지 당 1회 마운트 */}
    </div>
  );
}