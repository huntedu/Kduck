// src/components/templates/RankingSection.tsx
"use client";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import RankingList from "@/components/organisms/RankingList";
import type { RankingRowItem } from "@/components/molecules/RankingRow";
import { useQuery } from "@tanstack/react-query";
import { getNftMaxRanking, getIdolSumRanking, getGroupSumRanking, getUserPurchaseMaxRanking, } from "@/api/leaderboard";


export default function RankingSection() {
  // const { data: nftMax, isLoading: l1 } = useQuery({ queryKey: ["lb","nftMax"], queryFn: getNftMaxRanking });
  // const { data: idolSum, isLoading: l2 } = useQuery({ queryKey: ["lb","idolSum"], queryFn: getIdolSumRanking });
  // const { data: groupSum, isLoading: l3 } = useQuery({ queryKey: ["lb","groupSum"], queryFn: getGroupSumRanking });
  // const { data: buyerMax, isLoading: l4 } = useQuery({ queryKey: ["lb","buyerMax"], queryFn: getUserPurchaseMaxRanking });

  // 1) 훅 4개 먼저
  const { data: nftMax,   isLoading: l1 } = useQuery({
    queryKey: ['lb','nftMax'],
    queryFn: getNftMaxRanking,
    refetchInterval: (q) => (q.state.data?.snapshotInterval ? q.state.data.snapshotInterval * 1000 : false),
  });
  const { data: idolSum,  isLoading: l2 } = useQuery({
    queryKey: ['lb','idolSum'],
    queryFn: getIdolSumRanking,
    refetchInterval: (q) => (q.state.data?.snapshotInterval ? q.state.data.snapshotInterval * 1000 : false),
  });
  const { data: groupSum, isLoading: l3 } = useQuery({
    queryKey: ['lb','groupSum'],
    queryFn: getGroupSumRanking,
    refetchInterval: (q) => (q.state.data?.snapshotInterval ? q.state.data.snapshotInterval * 1000 : false),
  });
  const { data: buyerMax, isLoading: l4 } = useQuery({
    queryKey: ['lb','buyerMax'],
    queryFn: getUserPurchaseMaxRanking,
  });

  // 2) loading은 한 번만
  const loading = l1 || l2 || l3 || l4;

  const nft: RankingRowItem[] =
    nftMax?.items.map((x) => {
      const rankDelta: { text: string; tone: 'up' | 'down' }[] =
        x.rankChangeStatus !== 'SAME' && x.rankChange != null
          ? [{ text: String(Math.abs(x.rankChange)),
              tone: x.rankChangeStatus === 'UP' ? 'up' : 'down' }]
          : [];
      // 가격 변동도 배지로 보여주고 싶으면 아래 주석 해제
      // const priceDelta =
      //   x.nft.priceChangeStatus !== 'SAME' && x.nft.priceChange != null
      //     ? [{ text: `${x.nft.priceChange.toLocaleString()}`, tone: x.nft.priceChangeStatus === 'UP' ? 'up' : 'down' as const }]
      //     : [];

      return {
        rank: x.rank,
        title: x.nft.name,
        subtitle: `#${x.nft.serialNumber}`,
        thumb: x.nft.cardCoverImageUrl,
        value: x.nft.price,
        href: `/card/detail/${x.nft.cardId}`,
        badges: rankDelta, // [...rankDelta, ...priceDelta],
      };
    }) ?? [];

  const solo: RankingRowItem[] =
    idolSum?.items.map(x => ({
      rank: x.rank,
      title: x.idol.idolName,
      subtitle: x.idol.groupName,
      thumb: x.idol.idolImageUrl,
      value: x.idol.totalPrice,
    })) ?? [];

  const group: RankingRowItem[] =
    groupSum?.items.map(x => ({
      rank: x.rank,
      title: x.group.groupName,
      thumb: x.group.groupImageUrl,
      value: x.group.totalPrice,
    })) ?? [];

  // 개별 사용자 총구매액 랭킹
  const buyer: RankingRowItem[] =
    buyerMax?.items.map(x => ({
      rank: x.rank,
      title: x.user.userName,
      thumb: x.user.userProfileImageUrl ?? undefined,
      value: x.user.totalPurchaseAmount,
      href: `/profile/${x.user.userId}`,                 // ← 사용자 프로필
    })) ?? [];


  return (
    <section className="rounded-xl bg-gray-100 dark:bg-neutral-900 py-8 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">랭킹</h2>
        </div>

        <Tabs defaultValue="nft" className="w-full">
          <div className="w-full flex justify-center">
            <TabsList className="bg-transparent p-0 h-auto flex gap-4">
              <TabsTrigger value="nft"   
                className="btn btn-outline-glass h-10 px-6 text-sm data-[state=active]:btn-holo-fill data-[state=active]:text-white cursor-pointer"
              >
                개별 NFT
              </TabsTrigger>
              <TabsTrigger value="solo"
                className="btn btn-outline-glass h-10 px-6 text-sm data-[state=active]:btn-holo-fill data-[state=active]:text-white cursor-pointer"
              >
                개인 아티스트
              </TabsTrigger>
              <TabsTrigger value="group" 
                className="btn btn-outline-glass h-10 px-6 text-sm data-[state=active]:btn-holo-fill data-[state=active]:text-white cursor-pointer"
              >
                그룹 아티스트
              </TabsTrigger>
              <TabsTrigger value="buyer"
                className="btn btn-outline-glass h-10 px-6 text-sm data-[state=active]:btn-holo-fill data-[state=active]:text-white cursor-pointer"
              >
                구매자
              </TabsTrigger>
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
            <RankingList headerMiddle="사용자명" headerRight="총구매" items={buyer} />
          </TabsContent>
        </Tabs>
        {loading && <div className="mt-4 text-sm text-muted-foreground text-center">불러오는 중…</div>}
      </div>
    </section>
  );
}