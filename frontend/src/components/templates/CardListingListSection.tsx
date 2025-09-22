// src/components/templates/CardListingListSection.tsx
import React, { useState, useMemo } from "react";
import { CreditCard } from "lucide-react";
import { Card } from "@/components/ui/card";

import { CardListingListSectionProps } from "@/types/card";

import { CardListingFilterBar } from "@/components/organisms/CardListingFilterBar";
import { CardListingTableSection } from "@/components/organisms/CardListingTableSection";

export function CardListingListSection({ listings, card }: CardListingListSectionProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // 검색 및 정렬 수행
  const filteredSortedListings = useMemo(() => {
    const lowerSearch = searchTerm.toLowerCase();

    const filtered = listings.filter((listing) => {
      const sellerNameMatch = listing.userName.toLowerCase().includes(lowerSearch);
      const serialNumMatch = listing.nftSerialNumber.toString().includes(lowerSearch);
      return sellerNameMatch || serialNumMatch;
    });

    const sorted = filtered.sort((a, b) => {
      if (sortOrder === "asc") {
        return a.price - b.price;
      } else {
        return b.price - a.price;
      }
    });

    return sorted;
  }, [listings, searchTerm, sortOrder]);

  const handleReset = () => {
    setSearchTerm("");
    setSortOrder("asc");
  };

  return (
    <Card className="w-full rounded-xl border border-gray-400 bg-white shadow p-6 mt-8 gap-0">
      <div className="flex items-center gap-2 font-bold text-lg mb-4 dark:text-black">
        <CreditCard size={20} />
        판매 중인 NFT
      </div>

      <CardListingFilterBar
        searchTerm={searchTerm}
        sortOrder={sortOrder}
        onSearchTermChange={(e) => setSearchTerm(e.target.value)}
        onSortOrderChange={(e) => setSortOrder(e.target.value as "asc" | "desc")}
        onReset={handleReset}
      />

      <CardListingTableSection listings={filteredSortedListings} card={card} searchTerm={searchTerm} />
    </Card>
  );
}
