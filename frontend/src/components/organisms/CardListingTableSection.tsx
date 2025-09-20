"use client";

import React from "react";
import Link from "next/link";
import { UserIcon, Hash, DollarSign, LinkIcon } from "lucide-react";
import { CardListingListSectionProps } from "@/types/card";

export function CardListingTableSection({ listings }: CardListingListSectionProps) {
  const hasScroll = listings.length > 4;

  return (
    <section className="rounded-xl border p-0 mt-2 bg-gray-50">
      <div className={`rounded-xl m-1 ${hasScroll ? "max-h-[295px] overflow-y-auto" : ""}`}>
        <table className="w-full text-base">
          <thead className="sticky top-0 bg-gray-50 border-b">
            <tr>
              <th className="py-3 text-gray-500 font-normal text-center align-middle">
                <span className="inline-flex items-center justify-center gap-2 w-full">
                  <UserIcon size={16} />
                  판매자 이름
                </span>
              </th>
              <th className="py-3 text-gray-500 font-normal text-center align-middle">
                <span className="inline-flex items-center justify-center gap-2 w-full">
                  <Hash size={16} />
                  시리얼 넘버
                </span>
              </th>
              <th className="py-3 text-gray-500 font-normal text-center align-middle">
                <span className="inline-flex items-center justify-center gap-2 w-full">
                  <DollarSign size={16} />
                  판매가
                </span>
              </th>
              <th className="py-3 text-gray-500 font-normal text-center align-middle">
                <span className="inline-flex items-center justify-center gap-2 w-full">
                  <LinkIcon size={16} />
                  구매 버튼
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {listings.map((listing) => (
              <tr key={listing.listingId} className="border-b last:border-b-0">
                <td className="py-4 flex items-center gap-4 text-lg text-center justify-center">
                  {/* <Link href={`/profile/${listing.sellerId}`}> */}
                    <a>
                      <img
                        src={listing.profileImageUrl}
                        alt={listing.userName}
                        className="w-12 h-12 rounded-full object-cover cursor-pointer"
                      />
                    </a>
                  {/* </Link> */}
                  <span>{listing.userName}</span>
                </td>
                <td className="py-4 text-lg font-mono text-gray-700 text-center">{listing.nftSerialNumber}</td>
                <td className="py-4 text-lg text-gray-700 text-center">{listing.price.toLocaleString()} 소보로</td>
                <td className="py-4 text-center">
                  <button className="px-6 py-3 rounded bg-gradient-to-r from-blue-400 to-purple-500 text-white shadow hover:opacity-90 transition">
                    구매하기
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
