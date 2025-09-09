// src/mock/packDetailMock.ts
import { PackDetailApiResponse } from "../types/pack";

export const packDetailMock: PackDetailApiResponse = {
  pack: {
    packId: 1,
    name: "한정판 NFT 팩",
    providerName: "아티스트 엔터",
    price: 29000,
    startsAt: "2025-09-02T09:00:00Z",
    endsAt: "2025-09-10T23:59:59Z",
    remainingSlots: 450,
    totalSlots: 1000,
    coverImageUrl: "/images/nft-pack.png",
  },
  composition: [
    {
      cardId: 101,
      cardTitle: "스페셜 카드 1",
      artistName: "아티스트A",
      cardCoverImageUrl: "/images/card1.png",
      quantity: 2,
      currentQuantity: 1,
    },
    {
      cardId: 102,
      cardTitle: "스페셜 카드 2",
      artistName: "아티스트B",
      cardCoverImageUrl: "/images/card2.png",
      quantity: 5,
      currentQuantity: 4,
    },
    {
      cardId: 103,
      cardTitle: "스페셜 카드 3",
      artistName: "아티스트C",
      cardCoverImageUrl: "/images/card3.png",
      quantity: 2,
      currentQuantity: 0,
    },
    {
      cardId: 104,
      cardTitle: "스페셜 카드 4",
      artistName: "아티스트D",
      cardCoverImageUrl: "/images/card4.png",
      quantity: 3,
      currentQuantity: 3,
    },
  ],
  orders: {
    items: [
      {
        orderId: 5555,
        buyerId: 999,
        buyerName: "구매자1",
        buyerProfileImageUrl: "/images/buyer1.png",
        nftSerialNumber: "SN123456",
        purchasedAt: "2025-09-03T15:12:47Z",
      },
      {
        orderId: 5556,
        buyerId: 888,
        buyerName: "구매자2",
        buyerProfileImageUrl: "/images/buyer2.png",
        nftSerialNumber: "SN223456",
        purchasedAt: "2025-09-03T16:12:47Z",
      },
      {
        orderId: 5557,
        buyerId: 777,
        buyerName: "구매자3",
        buyerProfileImageUrl: "/images/buyer3.png",
        nftSerialNumber: "SN323456",
        purchasedAt: "2025-09-04T10:05:20Z",
      },
      {
        orderId: 5558,
        buyerId: 666,
        buyerName: "구매자4",
        buyerProfileImageUrl: "/images/buyer4.png",
        nftSerialNumber: "SN423456",
        purchasedAt: "2025-09-04T11:17:02Z",
      },
      {
        orderId: 5559,
        buyerId: 555,
        buyerName: "구매자5",
        buyerProfileImageUrl: "/images/buyer5.png",
        nftSerialNumber: "SN523456",
        purchasedAt: "2025-09-04T12:33:33Z",
      },
    ],
  },
};
