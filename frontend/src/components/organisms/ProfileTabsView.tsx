// src/components/organisms/ProfileTabsView.tsx
"use client";
import type { UserRecentTransactionItem } from "@/api/user/types"; // 타입을 mocks에서 가져오기
import { nft } from "@/api/user/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProfileNftGrid } from "./ProfileNftGrid";
import { EntryList } from "./ProfileEntryList";
import { ProfileWishlistGrid } from "./ProfileWishListGrid";

export function ProfileTabsView({
  myNfts = [],
  wishlistNfts = [],
  entries,
  isOwner,
}: { myNfts?: nft[]; wishlistNfts?: nft[]; entries: UserRecentTransactionItem[], isOwner: boolean }) {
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
          <ProfileNftGrid nfts={myNfts} isOwner={isOwner} />
        </TabsContent>

        <TabsContent value="wishlist" className="mt-4">
          <ProfileWishlistGrid nfts={wishlistNfts} isOwner={isOwner} />
        </TabsContent>
        <TabsContent value="entries" className="mt-4"><EntryList entries={entries} /></TabsContent>
      </Tabs>
  );
}