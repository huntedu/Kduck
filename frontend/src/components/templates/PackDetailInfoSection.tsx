// src/components/templates/PackDetailInfoSection.tsx
"use client";

import React, { useState, useEffect } from "react";
import { getRemainingTime } from "@/utils/timeUtils";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CalendarIcon, UserIcon, BoxIcon, Clock } from "lucide-react";

interface PackDetailInfoSectionProps {
  thumbnailUrl: string;
  packName: string;
  description: string;
  company: string;
  saleDate: string;
  price: string | number;
  stock: number;
  stockMax: number;
  endsAt: string;
  purchaseLimit: number;
  onBuy: () => void;
}

export function PackDetailInfoSection({
  thumbnailUrl,
  packName,
  description,
  company,
  saleDate,
  price,
  stock,
  stockMax,
  endsAt,
  purchaseLimit,
  onBuy
}: PackDetailInfoSectionProps) {
  const [saleEnds, setSaleEnds] = useState<string | null>(null);

  useEffect(() => {
    setSaleEnds(getRemainingTime(endsAt));
    const interval = setInterval(() => {
      setSaleEnds(getRemainingTime(endsAt));
    }, 1000);
    return () => clearInterval(interval);
  }, [endsAt]);

  return (
    <div className="grid grid-cols-2 gap-10 items-stretch w-full">
      <Card className="p-16 flex justify-center items-center h-full">
        <img src={thumbnailUrl} alt="NFT Pack Thumbnail" className="h-full w-auto object-contain" />
      </Card>
      <div className="flex flex-col gap-6 h-full">
        <Card className="p-8 flex flex-col gap-2 border border-gray-400 h-full">
          <div className="flex items-center gap-2 font-bold text-xl">
            <BoxIcon size={20} />
            팩 정보
          </div>
          <div className="mt-2 font-semibold text-lg">{packName}</div>
          <div className="text-muted-foreground text-base">{description}</div>
          <div className="flex items-center gap-2 mt-4 text-base">
            <UserIcon size={16} />
            {company}
          </div>
          <div className="flex items-center gap-2 mt-1 text-base">
            <CalendarIcon size={16} />
            {saleDate} <span className="ml-1 text-base text-muted-foreground">(판매 시작일)</span>
          </div>
        </Card>
        <Card className="p-8 flex flex-col gap-6 rounded-xl border border-gray-400 h-full">
          <div className="flex justify-between gap-10 pb-4 pr-6">
            {/* 왼쪽: 판매가, 판매 종료까지 */}
            <div>
              <div className="font-semibold text-xl">판매가</div>
              <div className="text-2xl font-bold">{price} <span className="font-normal text-base">소보로</span></div>
              <div className="mt-4 text-sm text-gray-500">판매 종료까지</div>
              <div className="flex items-center mt-1 gap-2">
                <Clock size={20} className="text-gray-500" />
                <span className="text-lg font-normal">{saleEnds ?? ""}</span>
              </div>
            </div>
            {/* 오른쪽: 남은 수량, 구매 한도 */}
            <div className="flex flex-col items-start gap-4 min-w-[180px]">
              <div>
                <div className="text-sm text-gray-500 mb-1">남은 수량</div>
                <div className="relative w-40">
                  <Progress value={stock / stockMax * 100} className="h-6 rounded-full" />
                  <span className="absolute inset-0 flex items-center justify-center text-white text-base font-medium">
                    {stock} / {stockMax}
                  </span>
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500 mb-1">구매 한도</div>
                <div className="flex items-center gap-2">
                  <UserIcon size={20} />
                  <span className="text-lg">{purchaseLimit}개</span>
                </div>
              </div>
            </div>
          </div>
          <Button size="lg" className="mt-auto w-full font-bold">구매 가능</Button>
        </Card>
      </div>
    </div>
  );
}
