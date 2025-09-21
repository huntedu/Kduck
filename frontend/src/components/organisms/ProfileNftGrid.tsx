// src/components/organisms/ProfileNftGrid.tsx
"use client";
import type { nft } from '@/api/user/types';
import { ProfileNftCard } from '../molecules/ProfileNftCard';

type Props = {
  nfts: nft[]
  isOwner: boolean;
  onView?: (n: nft) => void;
  onOffer?: (n: nft) => void;
  onBuy?: (n: nft) => void;
  onToggleWishlist?: (n: nft) => void;
  wishedIds?: number[]; // 위시에 체크된 항목 표시에 사용(옵션)
};

export function ProfileNftGrid({
  nfts,
  isOwner,
  onView,
  onOffer,
  onBuy,
  onToggleWishlist,
  wishedIds = [],
}: Props) {
  if (!nfts?.length) {
    return <div className="p-10 text-center text-gray-500">표시할 NFT가 없습니다.</div>;
  }

  const showOfferButton = !isOwner;
  const showWishlistActions = false;
  const sellingButton = isOwner;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
      {nfts.map((n) => (
        <ProfileNftCard
          key={n.nftid}
          nft={n}
          showOfferButton={showOfferButton}
          showWishlistActions={showWishlistActions}
          showSelligButton={sellingButton}
          onView={onView}
          onOffer={onOffer}
          onBuy={onBuy}
          onToggleWishlist={onToggleWishlist}
          wished={wishedIds.includes(n.nftid)}
        />
      ))}
    </div>
  )
}