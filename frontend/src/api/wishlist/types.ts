// 카드별 위시리스트 수
export type WishlistCountResponse = {
    cardId: number;
    wishCount: number;   // Long
    wishedByMe: boolean;
  };
  
// 위시 등록/삭제 요청
export type WishlistMutateRequest = {
  userId: number;
  cardId: number;
};
  
  // 유저별 위시리스트 조회 (프로필 페이지)
export type UserWishlistResponse = {
  profileUserId: number;
  total: number;
  items: Array<{
    cardId: number;
    cardTitle: string;
    artistName: string;
    provider: string;
    imgUrl: string;
    videoUrl: string;
  }>;
};