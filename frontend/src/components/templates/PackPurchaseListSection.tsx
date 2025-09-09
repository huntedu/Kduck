"use client";

import React from "react";
import { UserIcon, Clock } from "lucide-react";
import { PackOrderItem } from "@/types/pack";

interface PackPurchaseListSectionProps {
  orders: PackOrderItem[];
}

export function PackPurchaseListSection({ orders }: PackPurchaseListSectionProps) {
  const hasScroll = orders.length > 4;

  return (
    <section className="rounded-xl border border-gray-400 p-6 mt-8">
      {/* 헤더 */}
      <div className="flex items-center gap-2 font-bold text-lg mb-6">
        <Clock size={20} />
        최근 구매 이력 (Recent Purchases)
        <span className="ml-2 text-sm text-gray-400">- {orders.length}개 정도?</span>
      </div>
      <div className={`bg-gray-50 rounded-xl ${hasScroll ? "max-h-[295px] overflow-y-auto" : ""}`}>
        {/* 칼럼 제목 라인 */}
        <div className="grid grid-cols-12 items-center text-gray-500 text-sm sticky top-0 left-0 z-20 w-full bg-gray-50 px-6 py-4">
          <div className="col-span-4 flex items-center gap-2">
            <UserIcon size={16} />
            구매자 이름
          </div>
          <div className="col-span-3"># 시리얼 넘버</div>
          <div className="col-span-5 flex items-center gap-1">
            <Clock size={16} />
            구매일시
          </div>
        </div>
        {orders.map((order) => (
          <div
            key={order.orderId}
            className="grid grid-cols-12 items-center px-6 py-4 border-b border-gray-200 last:border-b-0"
          >
            {/* 프로필 썸네일 + 닉네임 */}
            <div className="col-span-4 flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gray-200 border border-gray-300 flex items-center justify-center overflow-hidden">
                <img
                  src={order.buyerProfileImageUrl}
                  alt={order.buyerName}
                  className="w-10 h-10 object-cover rounded-full"
                />
              </div>
              <div className="flex flex-col gap-0">
                <span className="font-medium">{order.buyerName}</span>
                <span className="text-xs text-gray-500">{order.buyerName}</span>
              </div>
            </div>
            {/* 시리얼 넘버 */}
            <div className="col-span-3 font-mono text-lg text-gray-700">{order.nftSerialNumber}</div>
            {/* 구매일시 */}
            <div className="col-span-5 text-sm text-gray-700">{order.purchasedAt}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
