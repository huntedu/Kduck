// src/types/landing_api.ts
export type SoboroAmount = number;

export type Rank = { rank: number };

// /leaderboards/nft/max
export type NftMaxItem = Rank & {
  nft: {
    nftId: number;
    name: string;
    serialNumber: number;      // UI에서 "#1234"로 표기
    price: SoboroAmount;       // "1250000"
    cardCoverImageUrl: string; // 썸네일
  };
};
export type NftMaxResponse = { items: NftMaxItem[] };

// /leaderboards/idol/sum
export type IdolSumItem = Rank & {
  idol: {
    idolId: number;
    name: string;
    idolImageUrl: string;
  };
  totalValue: SoboroAmount;    // 합산 금액(소보로)
  nftCount: number;
};
export type IdolSumResponse = { items: IdolSumItem[] };

// /leaderboards/group/sum
export type GroupSumItem = Rank & {
  group: {
    groupId: number;
    name: string;
    groupImageUrl: string;
  };
  totalValue: SoboroAmount;
  nftCount: number;
};
export type GroupSumResponse = { items: GroupSumItem[] };

// 구매자 랭킹 (/leaderboards/users/sum)
export type UsersSumItem = Rank & {
    user: {
      userId: number;
      name: string;
      profileImageUrl: string;
    };
    totalValue: SoboroAmount;   // 소보로
    holdingCount: number;
};
export type UsersSumResponse = { items: UsersSumItem[] };
  