export interface NftMaxRankingItem {
  rank: number;
  nft: {
    nftId: number;
    name: string;
    serialNumber: string;
    price: number;
    cardCoverImageUrl: string;
  };
}
export interface NftMaxRankingResponse {
  items: NftMaxRankingItem[];
}

export interface UserMaxRankingItem {
  rank: number;
  user: {
    userId: number;
    name: string;
    profileImageUrl: string;
  };
  topNft: {
    nftId: number;
    serialNumber: string;
    price: number;
    cardCoverImageUrl: string;
  };
}
export interface UserMaxRankingResponse {
  items: UserMaxRankingItem[];
}

export interface IdolSumRankingItem {
  rank: number;
  idol: {
    idolId: number;
    name: string;
    idolImageUrl: string;
  };
  totalValue: number;
  nftCount: number;
}
export interface IdolSumRankingResponse {
  items: IdolSumRankingItem[];
}

export interface GroupSumRankingItem {
  rank: number;
  group: {
    groupId: number;
    name: string;
    groupImageUrl: string;
  };
  totalValue: number;
  nftCount: number;
}
export interface GroupSumRankingResponse {
  items: GroupSumRankingItem[];
}

export interface UserSumRankingItem {
  rank: number;
  user: {
    userId: number;
    name: string;
    profileImageUrl: string;
  };
  totalValue: number;
  holdingCount: number;
}
export interface UserSumRankingResponse {
  items: UserSumRankingItem[];
}
