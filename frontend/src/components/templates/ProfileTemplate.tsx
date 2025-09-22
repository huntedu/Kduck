// src/components/templates/ProfileTemplate.tsx
"use client";
import type { User, UserRecentTransactionItem, nft } from "@/api/user/types";
import { ProfileHeader } from "../molecules/ProfileHeader";
import { ProfileTabsView } from "../organisms/ProfileTabsView";

export function ProfileTemplate({
  user,
  entries,
  isOwner = false, 
  wishlistNfts = [],
}: {
  user: User;
  entries: UserRecentTransactionItem[];
  isOwner?: boolean;
  wishlistNfts?: nft[];
}) {
  return (
    <div className="mx-auto max-w-6xl p-6">
      <ProfileHeader user={user} showEditButton={!!isOwner} />
      <ProfileTabsView
        myNfts={user.nfts || []}
        wishlistNfts={wishlistNfts}
        entries={entries || []}
        isOwner={isOwner}
      />
    </div>
  );
}
