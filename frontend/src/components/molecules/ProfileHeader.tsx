// src/components/molecules/ProfileHeader.tsx
"use client";

import type { User } from "@/api/user/types";
import type { UserProfile as StdUserProfile } from "@/api/profile/types";
import { toUserProfile } from "@/lib/adapters/userProfile";

import { GradientRing } from "@/components/atoms/GradientRing";
import { StatPill } from "@/components/atoms/StatPill";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";
import Link from "next/link";
import dayjs from "dayjs";

type Props = {
  user: User | StdUserProfile; // 둘 다 지원
  showEditButton?: boolean; // 수정 버튼 표시 여부
};


export function ProfileHeader({ user, showEditButton = true }: Props) {
  const u = toUserProfile(user); // ← 표준화 + 목업 보강
  return (
    <div className="
      rounded-2xl border border-gray-200 p-6 md:p-8
      bg-white shadow-sm
    ">
      <div className="flex items-center gap-6">
        <GradientRing>
          <div className="rounded-full bg-white p-[3px]">
            <Avatar className="h-24 w-24">
              <AvatarImage src={user.profileImageUrl} alt={user.name} />
              <AvatarFallback>{user.name?.[0] || "U"}</AvatarFallback>
            </Avatar>
          </div>
        </GradientRing>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl md:text-3xl font-semibold text-gray-900">
              {user.name}'s 프로필
            </h1>
            {showEditButton && (
              <Link href="/profile/edit">
                <Button 
                  variant="outline" 
                  size="sm"
                  className="
                    border-gray-200 text-gray-600
                    hover:bg-gray-50 hover:border-gray-300
                  "
                >
                  <Edit className="h-4 w-4 mr-2" />
                  수정
                </Button>
              </Link>
            )}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-gray-600">
            <StatPill>{user.email}</StatPill>
            <StatPill>{user.role}</StatPill>
            <StatPill>지갑: {u.walletAddress ? `${u.walletAddress.slice(0, 6)}...` : "연동안됨"}</StatPill>
            <StatPill>NFT {u.nftCount}개</StatPill>
            <StatPill>연동: {u.provider}</StatPill>
            {u.joinedAt && (
              <StatPill>{dayjs(u.joinedAt).format("YYYY.MM.DD 가입")}</StatPill>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
