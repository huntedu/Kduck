// src/components/templates/CardNftOwnerSection.tsx
import React, { useState, useMemo } from "react";
import { User } from "lucide-react";

import { CardNftOwnerListProps } from "@/types/card";

import { CardNftOwnerFilterBar } from "@/components/organisms/CardNftOwnerFilterBar";
import { CardNftOwnerTableSection } from "@/components/organisms/CardNftOwnerTableSection";

export function CardNftOwnerSection({ nftOwners, card }: CardNftOwnerListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // 필터링 및 정렬 로직
  const filteredSortedOwners = useMemo(() => {
    const lowerSearch = searchTerm.toLowerCase();
    const filtered = nftOwners.filter((owner) => {
      const ownerNameMatch = owner.ownerName.toLowerCase().includes(lowerSearch);
      const serialNumMatch = owner.serialNum.toString().includes(lowerSearch);
      return ownerNameMatch || serialNumMatch;
    });

    const sorted = filtered.sort((a, b) => {
      if (sortOrder === "asc") {
        return a.serialNum - b.serialNum;
      } else {
        return b.serialNum - a.serialNum;
      }
    });

    return sorted;
  }, [nftOwners, searchTerm, sortOrder]);

  // 초기화 함수
  const handleReset = () => {
    setSearchTerm("");
    setSortOrder("asc");
  };

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-2 font-bold text-lg mb-4">
        <User size={16} />
        소유자 보기
      </div>

      <CardNftOwnerFilterBar
        searchTerm={searchTerm}
        sortOrder={sortOrder}
        onSearchTermChange={(e) => setSearchTerm(e.target.value)}
        onSortOrderChange={(e) => {
          setSortOrder(e.target.value as "asc" | "desc");
        }}
        onReset={handleReset}
      />
      <CardNftOwnerTableSection nftOwners={filteredSortedOwners} card={card} searchTerm={searchTerm} />
    </div>
  );
}
