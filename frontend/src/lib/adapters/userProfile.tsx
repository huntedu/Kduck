// src/lib/adapters/userProfile.ts -- 현재 api 반환값과 기대하는 반환값의 격차로 만든 임시 파일
import type { User } from "@/api/user/types";
import type { UserProfile, Nft } from "@/api/profile/types";

const MOCK_NFTS: Nft[] = [
  {
    nftId: 1,
    title: "Demo Card #1",
    artist: "Artist A",
    provider: "SM",
    tokenId: "0xabc123",
    cardImageUrl: "/images/nft-card1.png",
  },
  {
    nftId: 2,
    title: "Demo Card #2",
    artist: "Artist B",
    provider: "HYBE",
    tokenId: "0xdef456",
    cardImageUrl: "/images/nft-card2.png",
  },
];

export function toUserProfile(input: User | UserProfile): UserProfile {
  // 이미 표준 타입이면 그대로(부족할 경우만 보강)
  if ("nfts" in input) {
    const u = input as UserProfile;
    return {
      ...u,
      provider: (u.provider as any) ?? "unknown",
      nftCount: typeof u.nftCount === "number" ? u.nftCount : (u.nfts?.length ?? 0),
      nfts: u.nfts ?? [],
    };
  }

  // API User -> UserProfile 변환 (부족 필드 보강)
  const u = input as User;
  const provider = (u.provider ?? "unknown") as UserProfile["provider"];

  // NFT는 아직 API에 없으므로 목업으로 채움 (필요 시 빈 배열로 바꿔도 됨)
  const nfts = MOCK_NFTS;
  const nftCount = nfts.length;

  return {
    userId: u.userId,
    name: u.name,
    email: u.email,
    profileImageUrl: u.profileImageUrl,
    role: u.role,
    provider,
    walletAddress: u.walletAddress,
    joinedAt: u.joinedAt,
    nfts,
    nftCount,
  };
}
