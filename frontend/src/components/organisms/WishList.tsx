// src/components/organisms/WishList.tsx
"use client";
import type { Nft } from "@/api/profile/types";
import { MyNftCard } from "../molecules/MyNftCard";

export function WishList({ nfts }: { nfts: Nft[] }) {
  // 위시리스트는 보유 NFT와 동일한 카드 디자인 사용
  // 실제로는 별도 API에서 위시리스트 데이터를 가져와야 함
  const wishlistNfts = nfts.slice(0, 1); // 목업용으로 첫 번째 NFT만 표시

  if (!wishlistNfts?.length) {
    <div className="text-gray-500 text-sm py-10 text-center">
      위시리스트가 비어있습니다.
    </div>
}

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
      {wishlistNfts.map((n) => (
        <MyNftCard key={n.nftId} nft={n} showWishlistActions={true} />
      ))}
    </div>
  );
}