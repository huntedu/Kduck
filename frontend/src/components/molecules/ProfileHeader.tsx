// src/components/molecules/ProfileHeader.tsx
"use client";

import type { User } from "@/api/user/types";

import { GradientRing } from "@/components/atoms/GradientRing";
import { StatPill } from "@/components/atoms/StatPill";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import dayjs from "dayjs";
import { Edit } from "lucide-react";
import Link from "next/link";

type Props = {
  user: User;
  showEditButton?: boolean; // 수정 버튼 표시 여부
};


export function ProfileHeader({ user, showEditButton }: Props) {
  return (
    <div className="
      rounded-2xl card-holo-outline kpi-glow p-6 md:p-8
      bg-white shadow-sm dark:bg-black dark:text-white
    ">
      <div className="flex items-center gap-6">
        <GradientRing>
          <div className="rounded-full p-[1px]">
            <Avatar className="h-24 w-24">
              <AvatarImage src={user.profileImageUrl || '/brand/kduck-soboro-v1.svg'} alt={user.name} />
              <AvatarFallback>{user.name?.[0] || "U"}</AvatarFallback>
            </Avatar>
          </div>
        </GradientRing>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl md:text-3xl font-semibold">
              {user.name}'s 프로필
            </h1>
            {showEditButton && (
              <Link href="/profile/my/edit">
                <Button 
                  variant="outline" 
                  size="sm"
                  className="
                    btn-holo-fill p-2
                  "
                >
                  <Edit className="h-4 w-4 mr-2" />
                  수정
                </Button>
              </Link>
            )}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-gray-600 dark:text-white">
            <StatPill className="text-xsm text-gray-600 dark:text-gray-300 dark:border-gray-300">{user.email}</StatPill>
            {user.createdAt && (
              <StatPill className="text-xsm text-gray-600 dark:text-gray-300 dark:border-gray-300">{dayjs(user.createdAt).format("YYYY.MM.DD 가입")}</StatPill>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
