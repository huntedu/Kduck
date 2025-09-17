"use client";
import type { UserProfile } from "@/api/profile/types";
import { ProfileHeader } from "../molecules/ProfileHeader";
import { ProfileTabsView } from "../organisms/ProfileTabsView";
import type { EntryItem } from "@/mocks/profile"; // 타입을 mocks에서 가져오기

export function ProfileTemplate({
  user,
  entries,
}: {
  user: UserProfile;
  entries: EntryItem[];
}) {
  return (
    <div className="mx-auto max-w-6xl p-6">
      <ProfileHeader user={user} showEditButton={true} />
      <ProfileTabsView nfts={user.nfts} entries={entries} />
    </div>
  );
}
