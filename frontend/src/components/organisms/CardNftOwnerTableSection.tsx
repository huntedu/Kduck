// src/components/organisms/CardNftOwnerTableSection.tsx
"use client";

import React from "react";
import Link from "next/link";
import { UserIcon, Hash } from "lucide-react";
import { useCardPurchase } from "@/store/cardPurchase";
import { useMyUserId } from "@/hooks/useMyUserId";
import { CardNftOwnerListProps } from "@/types/card";

interface CardNftOwnerTableSectionProps extends CardNftOwnerListProps {
  searchTerm: string;
}

export function CardNftOwnerTableSection({ nftOwners, card, searchTerm }: CardNftOwnerTableSectionProps) {
  const { openWithListing } = useCardPurchase();
  const myUserId = useMyUserId();

  return (
    <section className="rounded-xl border-gradient p-6 mt-2 bg-white dark:bg-black">
      <div className="rounded-xl m-1 max-h-[415px] min-h-[415px] overflow-y-auto">
        <table className="w-full text-base">
          <thead className="sticky top-0 bg-gray-50 border-b">
            <tr>
            <th className="py-3 text-gray-500 dark:text-white font-normal text-center align-middle dark:bg-black">
                <span className="inline-flex items-center justify-center gap-2 w-full">
                  <UserIcon size={16} />
                  소유자 이름
                </span>
              </th>
              <th className="py-3 text-gray-500 dark:text-white font-normal text-base text-center align-middle dark:bg-black">
                <span className="inline-flex items-center justify-center gap-2 w-full">
                  <Hash size={16} />
                  시리얼 넘버
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {nftOwners.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-6">
                  <div className="flex flex-col items-center justify-center gap-4 text-gray-500 text-base min-h-[300px]">
                    {searchTerm ? (
                      <p>검색 결과가 없습니다.</p>
                    ) : (
                      <>
                        <p>현재 아무도 소유하고 있지 않습니다. 팩을 구매하러 가시겠습니까?</p>
                        <Link href={`/pack/detail/${card.cardId}`} className="text-blue-600 hover:underline">
                          팩 구매하러 가기
                        </Link>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              nftOwners.map((nftOwner) => (
                <tr key={nftOwner.nftId} className="border-b last:border-b-0 dark:border-gray-300">
                  <td className="py-3 flex items-center gap-4 text-base text-center justify-center">
                    <Link href={`/profile/${nftOwner.ownerId}`}>
                        <img
                          src={nftOwner.ownerImageUrl || '/brand/kduck-soboro-v1.svg'}
                          alt={nftOwner.ownerName}
                          className="w-12 h-12 rounded-full object-cover cursor-pointer"
                        />
                    </Link>
                    <span>{nftOwner.ownerName}</span>
                  </td>
                  <td className="py-3 text-base font-mono text-gray-700 text-center dark:text-gray-200">#{nftOwner.serialNum}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
