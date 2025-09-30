// src/components/molecules/PackPurchaseListRow.tsx
"use client";

import React from "react";
import Link from "next/link";
import { PackPurchaseProfileImage } from "@/components/atoms";
import type { PackOrderItem } from "@/api/pack/types";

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
    <div className="grid grid-cols-12 items-center px-6 py-4 border-b dark:border-gray-700 last:border-b-0">
      {/* 프로필 썸네일 + 닉네임 */}
      <div className="col-span-4 flex items-center gap-3 justify-center dark:text-black">
        <Link href={`/profile/${order.buyerId}`}>
          <PackPurchaseProfileImage src={order.buyerProfileImageUrl||'/brand/kduck-soboro-v1.svg'} alt={order.buyerName} />
        </Link>
        <div className="flex flex-col gap-0 justify-center">
          <Link href={`/profile/${order.buyerId}`}>
            <span className="text-lg font-medium dark:text-white">{order.buyerName}</span>
          </Link>
        </div>
      </div>
      {/* 시리얼 넘버 */}
      <div className="col-span-4 font-mono text-lg text-gray-700 dark:text-gray-300 flex flex-col items-center justify-center gap-1">
        <span className="text-center">{order.nftSerialNumber[0]}</span>
        <span className="text-center">{order.nftSerialNumber[1]}</span>
        <span className="text-center">{order.nftSerialNumber[2]}</span>
      </div>
      {/* 구매일시 */}
      <div className="col-span-4 text-lg text-gray-700 dark:text-gray-300 flex items-center justify-center">{formatKoreanDate(order.purchasedAt)}</div>
    </div>
  );
}
