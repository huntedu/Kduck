// src/components/templates/RankingSection.tsx
"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import RankingList from "@/components/organisms/RankingList";
import type { RankingRowItem } from "@/components/molecules/RankingRow";
import type { NftMaxItem, IdolSumItem, GroupSumItem, UsersSumItem } from "@/types/landingApi";
import { nftMaxMock, idolSumMock, groupSumMock, usersSumMock } from "@/mocks/landing.mocks";

export default function RankingSection() {
  // NFT: rank + nft.price, subtitle = 시리얼
  const nft: RankingRowItem[] = nftMaxMock.items.map((x: NftMaxItem) => ({
    rank: x.rank,
    title: x.nft.name,
    subtitle: x.nft.serialNumber.toString(),      // "#123"
    thumb: x.nft.cardCoverImageUrl,
    value: x.nft.price,                // 최고가
  }));

  // 개인: rank + totalValue
  const solo: RankingRowItem[] = idolSumMock.items.map((x: IdolSumItem) => ({
    rank: x.rank,
    title: x.idol.name,
    thumb: x.idol.idolImageUrl,
    value: x.totalValue,               // 합계
  }));

  // 그룹: rank + totalValue
  const group: RankingRowItem[] = groupSumMock.items.map((x: GroupSumItem) => ({
    rank: x.rank,
    title: x.group.name,
    thumb: x.group.groupImageUrl,
    value: x.totalValue,               // 합계
  }));

  // 구매자: rank + totalValue (subtitle = 보유 개수)
  const buyer: RankingRowItem[] = usersSumMock.items.map((x: UsersSumItem) => ({
    rank: x.rank,
    title: x.user.name,
    subtitle: `보유 ${x.holdingCount.toLocaleString()}개`,
    thumb: x.user.profileImageUrl,
    value: x.totalValue,               // 합계
  }));

  return (
    <section className="bg-gray-100 py-12 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-gray-900">랭킹</h2>
        </div>

        <Tabs defaultValue="nft" className="w-full">
          <div className="w-full flex justify-center">
            <TabsList className="grid w-full max-w-xl grid-cols-4 mb-2 rounded-lg">
              <TabsTrigger value="nft">개별 NFT</TabsTrigger>
              <TabsTrigger value="solo">개인 아티스트</TabsTrigger>
              <TabsTrigger value="group">그룹 아티스트</TabsTrigger>
              <TabsTrigger value="buyer">구매자</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="nft">
            <RankingList headerMiddle={"제목\n시리얼번호"} headerRight="최고가" items={nft} />
          </TabsContent>

          <TabsContent value="solo">
            <RankingList headerMiddle="활동명" headerRight="합계" items={solo} />
          </TabsContent>

          <TabsContent value="group">
            <RankingList headerMiddle="그룹명" headerRight="합계" items={group} />
          </TabsContent>

          <TabsContent value="buyer">
            <RankingList headerMiddle="사용자명" headerRight="합계" items={buyer} />
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}
