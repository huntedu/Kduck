// src/components/organisms/ProfileWishListGrid.tsx
'use client'
import type { nft } from '@/api/user/types';
import { ProfileNftCard } from "@/components/molecules/ProfileNftCard";

type Props = {
  nfts: nft[];
  isOwner: boolean;
  onBuy?: (n: nft) => void;
  onToggleWishlist?: (n: nft) => void;
  wishedIds?: number[];
};

export function ProfileWishlistGrid({
  nfts,
  isOwner,
  onBuy,
  onToggleWishlist,
  wishedIds = [],
}: Props) {
  if (!nfts?.length) {
    return <div className="p-10 text-center text-gray-500">위시리스트가 비어 있습니다.</div>;
  }
  const showWishlistActions = isOwner;
  const showOfferButton = false;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
      {nfts.map((n) => (
        console.log(n),
        <ProfileNftCard
          key={n.nftId}
          nft={n}
          showOfferButton={showOfferButton}
          showWishlistActions={showWishlistActions}
          onBuy={onBuy}
          onToggleWishlist={onToggleWishlist}
          wished={wishedIds.includes(n.nftId)}
        />
      ))}
    </div>
  )
}