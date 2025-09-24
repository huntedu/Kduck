// src/components/templates/CardTopTransactionSection.tsx
"use client";

import React from "react";
import Link from "next/link";
import { User, Hash, DollarSign, CheckCircle } from "lucide-react";
import { CardTopTransactionSectionProps } from "@/types/card";

export function CardTopTransactionSection({ transactions }: CardTopTransactionSectionProps) {
  const topTransactions = transactions.slice(-5).reverse();

  return (
    <section className="rounded-xl border border-gray-400 p-6 mt-8 bg-white">
      <div className="flex items-center mb-4 gap-2 font-bold text-lg dark:text-black">
        <CheckCircle size={20} />
        최고 체결가 NFT Top 5
      </div>
      <section className="rounded-xl border p-1 mt-3 bg-gray-50 dark:border-gray-300">
        <table className="w-full text-base">
          <thead>
            <tr className="border-b dark:border-gray-300">
              <th className="py-3 text-gray-500 font-normal text-center align-middle">
                <span className="inline-flex items-center justify-center gap-2 w-full">
                  <User size={16} />
                  소유자 이름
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
                <tr key={idx} className="border-b last:border-b-0">
                  <td className="py-4 text-center">
                    <div className="flex items-center gap-4 justify-center">
                      <Link href={`/profile/${tx.buyerId}`}>
                          <img
                            src={tx.profileImageUrl || '/brand/kduck-soboro-v1.svg'}
                            alt={tx.userName}
                            className="w-14 h-14 rounded-full object-cover"
                          />
                      </Link>
                      <span className="dark:text-black text-lg">{tx.userName}</span>
                    </div>
                  </td>
                  <td className="py-6 text-lg text-center text-gray-700">#{tx.nftSerialNumber}</td>
                  <td className="py-6 text-lg text-center text-gray-700">
                    {tx.price.toLocaleString()} 소보로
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
