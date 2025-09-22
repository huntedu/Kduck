// src/components/organisms/ProfileTabsView.tsx
"use client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NftGrid } from "./MyNftGrid";
import { EntryList } from "./EntryList";
import { WishList } from "./WishList";
import { nft } from "@/api/user/types";
import type { EntryItem } from "@/mocks/profile"; // 타입을 mocks에서 가져오기

export function ProfileTabsView({ nfts, entries }: { nfts?: nft[]; entries: EntryItem[] }) {
  return (
    <Tabs defaultValue="nfts" className="mt-6">
        <TabsList className="bg-transparent grid w-full grid-cols-3 gap-4">
          {[
            { v: 'nfts', label: '보유 NFT' },
            { v: 'wishlist', label: '위시 리스트' },
            { v: 'entries', label: '활동 리스트' },
          ].map(t => (
            <TabsTrigger
              key={t.v}
              value={t.v}
              className="
                btn btn-outline-glass h-10 px-6 text-sm text-gray-600
                data-[state=active]:btn-holo-fill
                data-[state=active]:text-white
              "
            >
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>

      <TabsContent value="nfts" className="mt-4">
        <NftGrid nfts={nfts || []} />
      </TabsContent>
      
      <TabsContent value="wishlist" className="mt-4">
        <WishList nfts={nfts || []} />
      </TabsContent>
      
      <TabsContent value="entries" className="mt-4">
        <EntryList entries={entries} />
      </TabsContent>
    </Tabs>
  );
}