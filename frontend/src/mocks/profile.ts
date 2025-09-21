import { User } from "@/api/user/types";

export type EntryItem = {
  id: string;
  title: string;
  status: string;
  date: string;
  imageUrl?: string;
  amount?: string; // "30,000 소보드" 형태
  type?: '구매' | '판매'; // 거래 타입
  serialNumber?: string; // 일련번호
};

export const mockProfile: User = {
  userId: 12345,
  name: "크덕",
  email: "duck@example.com",
  profileImageUrl: "/images/profile-duck.png",
  role: "USER",
  provider: "google",
  walletAddress: "0x1234...abcd",
  walletBalance: 30_000,
  nft_count: 3,
  createdAt: "2025-09-16T10:00:00Z",
  nfts: [
    {
      nftid: 1,
      title: "K-POP Special Card #1",
      artistName: "에스파",
      provider: "SM",
      tokenId: "0xabc123",
      nftImageUrl: "/images/nft-card1.png",
    },
    {
      nftid: 2,
      title: "Limited Edition #7",
      artistName: "뉴진스",
      provider: "HYBE",
      tokenId: "0xdef456",
      nftImageUrl: "/images/nft-card2.png",
    },
    {
      nftid: 3,
      title: "Concert Ticket NFT",
      artistName: "세븐틴",
      provider: "Pledis",
      tokenId: "0xghi789",
      nftImageUrl: "/images/nft-card3.png",
    },
  ],
};

export const mockEntries: EntryItem[] = [
  { 
    id: 'e1', 
    title: 'K-POP Special Card #1', 
    status: '거래완료', 
    date: '2025.09.25', 
    imageUrl: '/placeholder.png',
    amount: '30,000 소보드',
    type: '구매',
    serialNumber: '0xabc123'
  },
  { 
    id: 'e2', 
    title: 'Limited Edition #7', 
    status: '거래완료', 
    date: '2025.09.24', 
    imageUrl: '/placeholder.png',
    amount: '25,000 소보드',
    type: '판매',
    serialNumber: '0xdef456'
  },
  { 
    id: 'e3', 
    title: 'Concert Ticket NFT', 
    status: '거래완료', 
    date: '2025.09.23', 
    imageUrl: '/placeholder.png',
    amount: '40,000 소보드',
    type: '구매',
    serialNumber: '0xghi789'
  },
  { 
    id: 'e4', 
    title: 'Rare Collection #3', 
    status: '거래완료', 
    date: '2025.09.22', 
    imageUrl: '/placeholder.png',
    amount: '35,000 소보드',
    type: '판매',
    serialNumber: '0xjkl012'
  },
  { 
    id: 'e5', 
    title: 'Exclusive Drop #5', 
    status: '거래완료', 
    date: '2025.09.21', 
    imageUrl: '/placeholder.png',
    amount: '28,000 소보드',
    type: '구매',
    serialNumber: '0xmno345'
  },
  { 
    id: 'e6', 
    title: 'Artist Special #2', 
    status: '거래완료', 
    date: '2025.09.20', 
    imageUrl: '/placeholder.png',
    amount: '32,000 소보드',
    type: '판매',
    serialNumber: '0xpqr678'
  },
];