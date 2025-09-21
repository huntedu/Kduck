// src/lib/adaptWishlist.ts
import type { nft } from '@/api/user/types'
import type { UserWishlistResponse } from '@/api/wishlist/types'

export function adaptWishlist(res: UserWishlistResponse): nft[] {
  return res.items.map(it => ({
    nftid: it.cardId,
    title: it.cardTitle,
    artistName: '-',
    provider: '-',
    tokenId: '-',
    nftImageUrl: it.imgUrl || '/images/nft-pack.png',
  }))
}
