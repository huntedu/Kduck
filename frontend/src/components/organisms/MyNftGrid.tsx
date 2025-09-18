// src/components/organisms/MyNftGrid.tsx
"use client";
import type { Nft } from "@/api/profile/types";
import { MyNftCard } from "../molecules/MyNftCard";

export function NftGrid({ nfts }: { nfts: Nft[] }) {
  if (!nfts?.length) {
    return (
      <div className="text-gray-500 text-sm py-10 text-center">
        보유한 NFT가 없습니다.
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
      {nfts.map((n) => (
        <MyNftCard key={n.nftId} nft={n} />
      ))}
    </div>
  );
}
