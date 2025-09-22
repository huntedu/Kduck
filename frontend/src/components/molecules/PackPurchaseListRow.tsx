// src/components/molecules/PackPurchaseListRow.tsx
"use client";

import React from "react";
import { PackPurchaseProfileImage } from "@/components/atoms";
import { PackOrderItem } from "@/types/pack";

interface PackPurchaseListRowProps {
  order: PackOrderItem;
}

function formatKoreanDate(dateString: string) {
  const date = new Date(dateString);
  const year = String(date.getFullYear()).slice(-2);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = date.getHours();
  const minute = date.getMinutes();
  const second = date.getSeconds();
  return `${year}년 ${month}월 ${day}일 ${hour}시 ${minute}분 ${second}초`;
}

export function PackPurchaseListRow({ order }: PackPurchaseListRowProps) {
  return (
    <div className="grid grid-cols-12 items-center px-6 py-4 border-b border-gray-200 last:border-b-0">
      {/* 프로필 썸네일 + 닉네임 */}
      <div className="col-span-4 flex items-center gap-3 justify-center">
        <PackPurchaseProfileImage src={order.buyerProfileImageUrl} alt={order.buyerName} />
        <div className="flex flex-col gap-0 justify-center">
          <span className="text-lg font-medium">{order.buyerName}</span>
        </div>
      </div>
      {/* 시리얼 넘버 */}
      <div className="col-span-4 font-mono text-lg text-gray-700 flex items-center justify-center">{order.nftSerialNumber}</div>
      {/* 구매일시 */}
      <div className="col-span-4 text-lg text-gray-700 flex items-center justify-center">{formatKoreanDate(order.purchasedAt)}</div>
    </div>
  );
}
