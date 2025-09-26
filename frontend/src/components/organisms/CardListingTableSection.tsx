// src/components/organisms/CardListingTableSection.tsx
"use client";

import React from "react";
import Link from "next/link";
import { UserIcon, Hash, DollarSign, LinkIcon } from "lucide-react";
import { useCardPurchase } from "@/store/cardPurchase";
import { cancelListing } from "@/api/listing";
import { useMyUserId } from "@/hooks/useMyUserId";
import { CardListingListSectionProps } from "@/types/card";
import SoboroIcon from "@/components/atoms/SoboroIcon";

interface CardListingTableSectionProps extends CardListingListSectionProps {
  searchTerm: string;
}

export function CardListingTableSection({ listings, card, searchTerm }: CardListingTableSectionProps) {
  const hasScroll = listings.length > 4;
  const { openWithListing } = useCardPurchase();
  const myUserId = useMyUserId();

  return (
    <section className="rounded-xl border-gradient p-0 mt-2 bg-gray-50 dark:bg-black">
      <div className={`rounded-xl m-1 ${hasScroll ? "max-h-[292px] overflow-y-auto" : ""}`}>
        <table className="w-full text-base">
          <thead className="sticky top-0 bg-gray-50 border-b dark:border-gray-300 dark:bg-black">
            <tr>
              <th className="py-3 text-gray-500 font-normal text-center align-middle">
                <span className="inline-flex items-center justify-center gap-2 w-full dark:text-white dark:bg-black">
                  <UserIcon size={16} />
                  판매자 이름
                </span>
              </th>
              <th className="py-3 text-gray-500 font-normal text-center align-middle">
                <span className="inline-flex items-center justify-center gap-2 w-full dark:text-white dark:bg-black">
                  <Hash size={16} />
                  시리얼 넘버
                </span>
              </th>
              <th className="py-3 text-gray-500 font-normal text-center align-middle">
                <span className="inline-flex items-center justify-center gap-2 w-full dark:text-white dark:bg-black">
                  <DollarSign size={16} />
                  판매가
                </span>
              </th>
              <th className="py-3 text-gray-500 font-normal text-center align-middle">
                <span className="inline-flex items-center justify-center gap-2 w-full dark:text-white dark:bg-black">
                  <LinkIcon size={16} />
                  구매 버튼
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {listings.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-6">
                  <div className="flex flex-col items-center justify-center gap-4 text-gray-500 text-base min-h-[300px]">
                    {searchTerm ? (
                      <p>검색 결과가 없습니다.</p>
                    ) : (
                      <p>현재 판매 중인 NFT가 없습니다.</p>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              listings.map((listing) => (
                <tr key={listing.listingId} className="border-b last:border-b-0">
                  <td className="py-4 flex items-center gap-4 text-lg text-center justify-center">
                    <Link href={`/profile/${listing.sellerId}`}>
                      <img
                        src={listing.profileImageUrl || '/brand/kduck-soboro-v1.svg'}
                        alt={listing.userName}
                        className="w-12 h-12 rounded-full object-cover cursor-pointer"
                      />
                    </Link>
                    <span>{listing.userName}</span>
                  </td>
                  <td className="py-4 text-lg font-mono text-gray-700 text-center dark:!text-gray-200">#{listing.nftSerialNumber}</td>
                  <td className="py-4 text-lg text-gray-700 text-center dark:text-gray-300">
                    <SoboroIcon value={listing.price} size={30} className="!text-gray-600 dark:!text-gray-300 !font-medium"/>
                    {/* {listing.price.toLocaleString()} 소보로 */}
                  </td>
                  <td className="py-4 text-center">
                    {myUserId === listing.sellerId ? (
                      <button
                        onClick={async () => {
                          if (window.confirm('판매를 취소하시겠습니까?')) {
                            try {
                              await cancelListing(listing.listingId, listing.sellerId);
                              window.location.reload();
                            } catch (e) {
                              alert('판매 취소에 실패했습니다.');
                            }
                          }
                        }}
                        className="px-5 py-3 rounded bg-gray-200 text-gray-700 hover:bg-gray-300 transition text-base font-medium leading-normal rounded-3xl"
                      >
                        판매취소
                      </button>
                    ) : (
                      <button
                        onClick={() => openWithListing(listing, card)}
                        className="px-5 py-3 rounded bg-gradient-to-r btn btn-holo-fill cursor-pointer text-white shadow hover:opacity-90 transition text-base font-medium leading-normal"
                      >
                        구매하기
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
