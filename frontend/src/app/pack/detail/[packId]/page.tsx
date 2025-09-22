// src/app/pack/detail/[packId]/page.tsx: 팩 상세 페이지
"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getPackDetail } from "@/api/pack";
import { PackDetailResponse } from "@/api/pack/types";

// import { PackDetailInfoSection } from "@/components/templates/PackDetailInfoSection";
import { PackCompositionCardListSection } from "@/components/templates/PackCompositionCardListSection";
import { PackPurchaseListSection } from "@/components/templates/PackPurchaseListSection";
import PackPurchaseDialog from "@/components/organisms/PackPurchaseDialog";
import PackPurchaseConfirm from "@/components/organisms/PackPurchaseConfirm";
import PackPurchaseOpen from "@/components/organisms/PackPurchaseOpen";
import PackDetailLoading from "@/components/skeletons/PackDetailLoading";
import { PackDetailInfoSection } from '@/components/templates/PackDetailInfoSection';


export default function Page() {
  const { packId } = useParams();
  
  const { data, isLoading, error } = useQuery<PackDetailResponse>({
    queryKey: ["packDetail", packId],
    queryFn: () => getPackDetail(Number(packId)),
    enabled: !!packId,
  });

  if (isLoading) return <PackDetailLoading />;
  if (error) return <div>오류가 발생했습니다.</div>;
  if (!data) return <div>데이터가 없습니다.</div>;

  // PackDetail API 응답 데이터를 하위 컴포넌트용 props로 가공
  // const packData = {
  //   coverImageUrl: data.pack.coverImageUrl,
  //   title: data.pack.title,
  //   description: data.pack.description,
  //   providerName: data.pack.providerName,
  //   startsAt: data.pack.startsAt,
  //   price: data.pack.price,
  //   currentQuantity: data.pack.currentQuantity,
  //   quantity: data.pack.quantity,
  //   endsAt: data.pack.endsAt,
  //   purchaseLimit: data.pack.purchaseLimit,
  //   status: data.pack.status,
  // };

  return (
    <div className="container mx-auto px-8 py-8">
      {/* <PackDetailInfoSection {...packData} /> */}
      {/* <PackDetailInfoSection pack={data.pack} />
      <PackCompositionCardListSection composition={data.composition} /> */}
      <PackDetailInfoSection pack={data.pack} composition={data.composition}/>
      {data.pack.status !== "UPCOMING" && <PackPurchaseListSection orders={data.orders.items} />}
    
      {/* 구매 모달: 전역 한 번만 렌더 */}
      <PackPurchaseDialog />
      <PackPurchaseConfirm />
      <PackPurchaseOpen />  
    </div>
  );
}