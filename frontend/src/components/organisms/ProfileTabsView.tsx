// src/components/organisms/ProfileTabsView.tsx
"use client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NftGrid } from "./MyNftGrid";
import { EntryList } from "./EntryList";
import { WishList } from "./WishList";
import { Nft } from "@/api/profile/types";
import type { EntryItem } from "@/mocks/profile"; // 타입을 mocks에서 가져오기

export function ProfileTabsView({ nfts, entries }: { nfts: Nft[]; entries: EntryItem[] }) {
  return (
    <Tabs defaultValue="nfts" className="mt-6">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="nfts">보유 NFT</TabsTrigger>
        <TabsTrigger value="wishlist">위시 리스트</TabsTrigger>
        <TabsTrigger value="entries">활동 리스트</TabsTrigger>
      </TabsList>

      <TabsContent value="nfts" className="mt-4">
        <NftGrid nfts={nfts} />
      </TabsContent>
      
      <TabsContent value="wishlist" className="mt-4">
        <WishList nfts={nfts} />
      </TabsContent>
      
      <TabsContent value="entries" className="mt-4">
        <EntryList entries={entries} />
      </TabsContent>
    </Tabs>
  );
}