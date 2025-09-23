// src/components/templates/ProfileTemplate.tsx
"use client";
import type { User, nft } from "@/api/user/types";
import type { EntryItem } from "@/mocks/profile";
import { ProfileHeader } from "../molecules/ProfileHeader";
import { ProfileTabsView } from "../organisms/ProfileTabsView";
import NftOfferDialog from "../organisms/NftOfferDialog";


export function ProfileTemplate({
  user,
  entries,
  isOwner = false, 
  wishlistNfts = [],
}: {
  user: User;
  entries: EntryItem[];
  isOwner?: boolean;
  wishlistNfts?: nft[];
}) {
  return (
    <div className="mx-auto max-w-6xl p-6">
      <ProfileHeader user={user} showEditButton={!!isOwner} />
      <ProfileTabsView
        myNfts={user.nfts || []}
        wishlistNfts={wishlistNfts}
        entries={entries}
        isOwner={isOwner}
      />

      {/* NftOfferDialog 한 번만 마운트 */}
      <NftOfferDialog />
    </div>
  );
}
