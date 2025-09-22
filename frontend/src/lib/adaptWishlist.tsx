import type { nft } from '@/api/user/types';
import type { UserWishlistResponse } from '@/api/wishlist/types';

/**
 * 서버 UserWishlistResponse → 프론트 nft[] 변환
 */
export function adaptWishlist(res: UserWishlistResponse | undefined | null): nft[] {
  if (!res?.items?.length) return [];

  const seen = new Set<number>();
  const rows: nft[] = [];

  for (const it of res.items) {
    const cid = Number(it.cardId);
    if (!Number.isFinite(cid) || seen.has(cid)) continue;
    seen.add(cid);

    rows.push({
      nftId: cid,                          // 서버에서 개별 nftId 제공 안 함 → cardId로 채움
      cardId: cid,                         // 동일하게 cardId 유지
      title: it.cardTitle ?? 'Untitled',
      artistName: '-',                     // 서버 응답에 없음 → 기본값
      provider: '-',                       // 서버 응답에 없음 → 기본값
      seiralNum: cid,                      // 서버 응답에 없음 → 임시로 cardId 사용
      nftImageUrl: it.imgUrl ?? '/placeholder.png',
      status: 'NOT_SALE',
    });
  }

  return rows;
}

/**
 * (옵션) 위시 카드 ID 배열 추출
 */
export function extractWishedIds(res: UserWishlistResponse | undefined | null): number[] {
  if (!res?.items?.length) return [];
  const ids: number[] = [];
  const seen = new Set<number>();
  for (const it of res.items) {
    const cid = Number(it.cardId);
    if (Number.isFinite(cid) && !seen.has(cid)) {
      seen.add(cid);
      ids.push(cid);
    }
  }
  return ids;
}
