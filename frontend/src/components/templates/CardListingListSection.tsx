import React from "react";
import { CreditCard } from "lucide-react";
import { Card } from "@/components/ui/card";

import { CardListingListSectionProps } from "@/types/card";

import { CardListingFilterBar } from "@/components/organisms/CardListingFilterBar";
import { CardListingTableSection } from "@/components/organisms/CardListingTableSection";

export function CardListingListSection({ listings }: CardListingListSectionProps) {
  return (
    // 'p-8 flex flex-col gap-2 border border-gray-400 h-full'
    <Card className="w-full rounded-xl border border-gray-400 bg-white shadow p-6 mt-8 gap-0">
      <div className="flex items-center gap-2 font-bold text-lg mb-4">
        <CreditCard size={20} />
        판매 중인 NFT
      </div>

      <CardListingFilterBar />

      <CardListingTableSection listings={listings} />
    </Card>
  );
}
