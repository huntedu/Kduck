"use client";

import React from "react";
import { BoxIcon, StarIcon } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { PackCompositionCard } from "@/types/pack";

// 남은 수량 bar Molecule (나중에 분리 용도 그대로)
interface RemainingQuantityBarProps {
  current: number;
  total: number;
}
function RemainingQuantityBar({ current, total }: RemainingQuantityBarProps) {
  return (
    <div>
      <div className="text-sm text-gray-500 mb-1">남은 수량</div>
      <div className="relative w-40">
        <Progress value={current / total * 100} className="h-6 rounded-full" />
        <span className="absolute inset-0 flex items-center justify-center text-white text-base font-medium">
          {current} / {total}
        </span>
      </div>
    </div>
  );
}

interface PackCompositionCardListSectionProps {
  composition: PackCompositionCard[];
}

export function PackCompositionCardListSection({ composition }: PackCompositionCardListSectionProps) {
  const hasScroll = composition.length > 3;

  return (
    <section className="rounded-xl border border-gray-400 p-6 mt-8">
      <div className="flex items-center gap-2 font-bold text-lg mb-6">
        <BoxIcon size={20} />
        팩에 포함된 카드 목록
      </div>
      <div
        className={`bg-gray-50 rounded-xl p-6 ${
            composition.length > 3 ? "max-h-[414px] overflow-y-auto" : ""
        }`}
      >
        {composition.map((card) => (
          <div
            key={card.cardId}
            className="flex items-center justify-between border border-gray-400 rounded-xl bg-white py-4 px-6 mb-4 last:mb-0"
          >
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 flex items-center justify-center rounded-lg border border-gray-300 bg-gray-100 overflow-hidden">
                <img
                  src={card.cardCoverImageUrl}
                  alt={card.cardTitle}
                  className="w-16 h-16 object-contain"
                />
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 font-semibold text-base">
                  <BoxIcon size={16} />
                  {card.cardTitle}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <StarIcon size={14} />
                  {card.artistName}
                </div>
              </div>
            </div>
            <RemainingQuantityBar current={card.currentQuantity} total={card.quantity} />
          </div>
        ))}
      </div>
    </section>
  );
}
