// src/api/leaderboard/types.ts

// BE와 1:1
export interface RankDelta {
  rank: number;
  rankChange: number | null;
  rankChangeStatus: 'UP' | 'DOWN' | 'SAME';
  prevRank: number | null;
}

export interface NftMaxRankingResponse {
  asOf: string;
  snapshotInterval: number;
  items: Array<
    {
      nft: {
        nftId: number;
        cardId: number;
        name: string;
        serialNumber: string;
        price: number;
        prevPrice: number;
        priceChange: number;
        priceChangeStatus: 'UP' | 'DOWN' | 'SAME';
        cardCoverImageUrl: string;
      };
    } & RankDelta
  >;
}

export interface UserMaxRankingResponse {
  items: Array<{
    rank: number;
    user: { userId: number; name: string; profileImageUrl: string };
    topNft: { nftId: number; serialNumber: string; price: number; cardCoverImageUrl: string };
  }>;
}

export interface IdolSumRankingResponse {
  asOf: string;
  snapshotInterval: number;
  items: Array<
    {
      idol: {
        idolId: number;
        idolName: string;
        groupId: number;
        groupName: string;
        idolImageUrl: string;
        totalPrice: number;
      };
    } & RankDelta
  >;
}

export interface GroupSumRankingResponse {
  asOf: string;
  snapshotInterval: number;
  items: Array<
    {
      group: {
        groupId: number;
        groupName: string;
        groupImageUrl: string;
        totalPrice: number;
      };
    } & RankDelta
  >;
}

export interface UserPurchaseMaxRankingResponse {
  asOf: string;
  snapshotInterval: number;
  items: Array<
    {
      user: {
        userId: number;
        userName: string;
        userProfileImageUrl: string | null;
        totalPurchaseAmount: number;
      };
    } & RankDelta
  >;
}