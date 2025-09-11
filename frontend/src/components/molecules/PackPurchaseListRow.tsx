// src/components/molecules/PackPurchaseListRow.tsx
"use client";

import React from "react";
import { PackPurchaseProfileImage } from "@/components/atoms";
import { PackOrderItem } from "@/types/pack";

interface PackPurchaseListRowProps {
  order: PackOrderItem;
}

export function PackPurchaseListRow({ order }: PackPurchaseListRowProps) {
  return (
    <div className="grid grid-cols-12 items-center px-6 py-4 border-b border-gray-200 last:border-b-0">
      {/* 프로필 썸네일 + 닉네임 */}
      <div className="col-span-4 flex items-center gap-3">
        <PackPurchaseProfileImage src={order.buyerProfileImageUrl} alt={order.buyerName} />
        <div className="flex flex-col gap-0">
          <span className="font-medium">{order.buyerName}</span>
          {/* <span className="text-xs text-gray-500">{order.buyerName}</span> */}
        </div>
      </div>
      {/* 시리얼 넘버 */}
      <div className="col-span-3 font-mono text-lg text-gray-700">{order.nftSerialNumber}</div>
      {/* 구매일시 */}
      <div className="col-span-5 text-sm text-gray-700">{order.purchasedAt}</div>
    </div>
  );
}
