// src/components/templates/CardNftOwnerSection.tsx
import React from "react";
import { CreditCard, User } from "lucide-react";
import { Card } from "@/components/ui/card";

import { CardNftOwnerListProps } from "@/types/card";

import { CardNftOwnerFilterBar } from "@/components/organisms/CardNftOwnerFilterBar";
import { CardNftOwnerTableSection } from "@/components/organisms/CardNftOwnerTableSection";

export function CardNftOwnerSection({ nftOwners, card }: CardNftOwnerListProps) {
  return (
    // <Card className="w-full rounded-xl border border-gray-400 bg-white shadow p-6 mt-8 gap-0">
    <div className="flex flex-col">
      <div className="flex items-center gap-2 font-bold text-lg mb-4">
        <User size={16} />
        소유자 보기
      </div>

      <CardNftOwnerFilterBar />
      <CardNftOwnerTableSection nftOwners={nftOwners} card={card} />
    {/* </Card> */}
    </div>
  );
}
