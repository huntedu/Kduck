//src/components/molecules/MyNftCard.tsx
"use client";
import Image from "next/image";
import type { Nft } from "@/api/profile/types";
import { Button } from "@/components/ui/button";
import { Eye, Heart, ShoppingCart } from "lucide-react";

type Props = {
  nft: Nft;
  showWishlistActions?: boolean; // 위시리스트에서 사용할 때 다른 액션 표시
};

export function MyNftCard({ nft, showWishlistActions = false }: Props) {
  return (
    <div className="rounded-lg border p-3 hover:shadow-sm transition bg-white">
      <div className="relative aspect-[4/3] w-full rounded-md overflow-hidden border bg-gray-50">
        <Image
          src={nft.cardImageUrl || "/images/nft-pack.png"}
          alt={nft.title}
          fill
          className="object-cover"
        />
        {showWishlistActions && (
          <div className="absolute top-2 right-2">
            <Button size="sm" variant="secondary" className="h-8 w-8 p-0 rounded-full">
              <Heart className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
      {/* NFT 정보 */}
      <div className="p-4 space-y-2">
        <h3 className="font-medium text-sm">{nft.title}</h3>
        <p className="text-xs text-gray-600">아티스트명: {nft.artist}</p>
        <p className="text-xs text-gray-600">발행회사: {nft.provider}</p>
        <p className="text-xs text-gray-600">일련번호: {nft.tokenId}</p>
        
        {/* 액션 버튼 */}
        <div className="flex gap-2 pt-2">
          <Button size="sm" variant="outline" className="flex-1">
            <Eye className="h-4 w-4 mr-1" />
            상세보기
          </Button>
          {showWishlistActions ? (
            <Button size="sm" className="flex-1">
              <ShoppingCart className="h-4 w-4 mr-1" />
              구매하기
            </Button>
          ) : (
            <Button size="sm" className="flex-1">
              Offer
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}