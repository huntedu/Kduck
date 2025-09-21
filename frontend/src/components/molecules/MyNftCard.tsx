//src/components/molecules/MyNftCard.tsx
"use client";
import Image from "next/image";
import type { nft } from "@/api/user/types";
import { Button } from "@/components/ui/button";
import { Eye, Heart, ShoppingCart } from "lucide-react";

type Props = {
  nft: nft;
  showWishlistActions?: boolean; // 위시리스트에서 사용할 때 다른 액션 표시
};

export function MyNftCard({ nft, showWishlistActions = false }: Props) {
  return (
    <div className="
      bg-white rounded-2xl overflow-hidden 
      card-holo-outline
      hover:shadow-lg hover:scale-[1.02]
      transition-all duration-300
    ">
      <div className="relative h-48 bg-gray-100">
      <Image
          src={nft.nftImageUrl || "/images/nft-pack.png"}
          alt={nft.title}
          fill
          className="object-cover"
        />
        {showWishlistActions && (
          <div className="absolute top-2 right-2">
            <Button 
              size="sm" 
              variant="secondary" 
              className="
                h-8 w-8 p-0 rounded-full 
                bg-white/90 hover:bg-white 
                border border-gray-200
                shadow-sm
              "
            >
              <Heart className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
      {/* NFT 정보 */}
      <div className="p-4 space-y-2">
        <h3 className="font-medium text-sm">{nft.title}</h3>
        <p className="text-xs text-gray-600">아티스트명: {nft.artistName}</p>
        <p className="text-xs text-gray-600">발행회사: {nft.provider}</p>
        <p className="text-xs text-gray-600">일련번호: {nft.tokenId}</p>
        
        {/* 액션 버튼 */}
        <div className="flex gap-2 pt-2">
        <Button 
            size="sm" 
            variant="outline" 
            className="
              flex-1 h-8 text-xs rounded-full
              btn-outline-glass text-blue-700
              hover:btn-holo-fill hover:text-purple-700
              transition-all duration-300
            "
          >
            <Eye className="h-4 w-4 mr-1" />
              상세보기
          </Button>
          {showWishlistActions ? (
            <Button 
            size="sm" 
            className="
              flex-1 h-8 text-xs rounded-full
              btn-holo-fill text-white
            "
          >
            <ShoppingCart className="h-4 w-4 mr-1" />
              구매하기
          </Button>
          ) : (
            <Button 
              size="sm" 
              className="
                flex-1 h-8 text-xs rounded-full
                btn-holo-fill text-white
              "
            >
              Offer
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}