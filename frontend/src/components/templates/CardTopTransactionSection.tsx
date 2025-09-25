// src/components/templates/CardTopTransactionSection.tsx
"use client";

import React from "react";
import Link from "next/link";
import { User, Hash, DollarSign, CheckCircle } from "lucide-react";
import { CardTopTransactionSectionProps } from "@/types/card";
import SoboroIcon from "../atoms/SoboroIcon";

export function CardTopTransactionSection({ transactions }: CardTopTransactionSectionProps) {
  const topTransactions = transactions.slice(-5).reverse();

  return (
    <section className="rounded-xl border-gradient p-6 mt-8 bg-white dark:bg-black">
      <div className="flex items-center mb-4 gap-2 font-bold text-lg">
        <CheckCircle size={20} />
        최고 체결가 NFT Top 5
      </div>
      <section className="rounded-xl p-1 mt-3 bg-gray-50 dark:bg-black">
        <table className="w-full text-base">
          <thead>
            <tr className="border-b dark:border-gray-300">
              <th className="py-3 text-gray-500 dark:text-white font-normal text-center align-middle">
                <span className="inline-flex items-center justify-center gap-2 w-full">
                  <User size={16} />
                  소유자 이름
                </span>
              </th>
              <th className="py-3 text-gray-500 dark:text-white font-normal text-center align-middle">
                <span className="inline-flex items-center justify-center gap-2 w-full">
                  <Hash size={16} />
                  시리얼 넘버
                </span>
              </th>
              <th className="py-3 text-gray-500 dark:text-white font-normal text-center align-middle">
                <span className="inline-flex items-center justify-center gap-2 w-full">
                  <DollarSign size={16} />
                  최고 체결가
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {topTransactions.length === 0 ? (
              <tr>
                <td colSpan={3} className="py-6 text-center text-gray-500 text-base">
                  체결된 NFT가 없습니다.
                </td>
              </tr>
            ) : (
              topTransactions.map((tx, idx) => (
                <tr key={idx} className="border-b dark:border-white last:border-b-0">
                  <td className="py-4 text-center">
                    <div className="flex items-center gap-4 justify-center">
                      <Link href={`/profile/${tx.buyerId}`}>
                          <img
                            src={tx.profileImageUrl || '/brand/kduck-soboro-v1.svg'}
                            alt={tx.userName}
                            className="w-14 h-14 rounded-full object-cover"
                          />
                      </Link>
                      <span className=" text-lg">{tx.userName}</span>
                    </div>
                  </td>
                  <td className="py-6 text-lg text-center text-gray-700 dark:text-gray-300">#{tx.nftSerialNumber}</td>
                  <td className="py-6 text-lg text-center text-gray-700">
                    <SoboroIcon value={tx.price} size={30} className="!text-gray-600 dark:!text-gray-300 !font-medium"/>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </section>
  );
}
