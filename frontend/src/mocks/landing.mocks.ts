// src/mocks/landing.moks.ts
import type {
  NftMaxResponse, IdolSumResponse, GroupSumResponse, UsersSumResponse
} from "@/types/landing_api";

const ph = "/placeholder.png";

// NFT별 최고가
export const nftMaxMock: NftMaxResponse = {
  items: [
    { rank: 1, nft: { nftId: 101, name: "K-Album",        serialNumber: 1024, price: 1250000, cardCoverImageUrl: ph } },
    { rank: 2, nft: { nftId: 102, name: "FanCam Epic",    serialNumber: 77,   price: 890000,  cardCoverImageUrl: ph } },
    { rank: 3, nft: { nftId: 103, name: "Photocard Rare", serialNumber: 12,   price: 730000,  cardCoverImageUrl: ph } },
  ],
};

// 개인 아티스트 합산
export const idolSumMock: IdolSumResponse = {
  items: [
    { rank: 1, idol: { idolId: 11, name: "민지",   idolImageUrl: ph }, totalValue: 98000000, nftCount: 412 },
    { rank: 2, idol: { idolId: 12, name: "정국",   idolImageUrl: ph }, totalValue: 91000000, nftCount: 371 },
    { rank: 3, idol: { idolId: 13, name: "장원영", idolImageUrl: ph }, totalValue: 84000000, nftCount: 298 },
  ],
};

// 그룹 합산
export const groupSumMock: GroupSumResponse = {
  items: [
    { rank: 1, group: { groupId: 21, name: "BTS",       groupImageUrl: ph }, totalValue: 423000000, nftCount: 1550 },
    { rank: 2, group: { groupId: 22, name: "NewJeans",  groupImageUrl: ph }, totalValue: 387000000, nftCount: 1282 },
    { rank: 3, group: { groupId: 23, name: "SEVENTEEN", groupImageUrl: ph }, totalValue: 369000000, nftCount: 1210 },
  ],
};

// 구매자(NFT 구매가격 총합 기준)
export const usersSumMock: UsersSumResponse = {
  items: [
    { rank: 1, user: { userId: 1, name: "@ducklover", profileImageUrl: ph }, totalValue: 2400000, holdingCount: 888 },
    { rank: 2, user: { userId: 2, name: "@ethwhale",  profileImageUrl: ph }, totalValue: 1950000, holdingCount: 432 },
    { rank: 3, user: { userId: 3, name: "@kpopfan",   profileImageUrl: ph }, totalValue: 1600000, holdingCount: 1 },
  ],
};
