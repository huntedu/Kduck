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
    <section className="rounded-xl bg-gray-100 dark:bg-neutral-900 py-8 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            랭킹
          </h2>
        </div>

        <Tabs defaultValue="nft" className="w-full">
          {/* 리스트 래퍼: 개별 버튼으로 나열 */}
          <div className="w-full flex justify-center">
            {/* 회색 바탕 없애고 개별 칩으로 */}
            <TabsList className="bg-transparent p-0 h-auto flex gap-4">
              {[
                { v:'nft',   label:'개별 NFT' },
                { v:'solo',  label:'개인 아티스트' },
                { v:'group', label:'그룹 아티스트' },
                { v:'buyer', label:'구매자' },
              ].map(t => (
                <TabsTrigger
                  key={t.v}
                  value={t.v}
                  className="
                    btn btn-outline-glass h-10 px-6 text-sm text-gray-600
                    data-[state=active]:btn-holo-fill
                    data-[state=active]:text-white
                    cursor-pointer
                  "
                >
                  {t.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <TabsContent value="nft">
            <RankingList headerMiddle={"제목 | 시리얼번호"} headerRight="최고가" items={nft} />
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
