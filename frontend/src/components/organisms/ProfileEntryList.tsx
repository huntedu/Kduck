// src/components/organisms/ProfileEntryList.tsx
"use client";
import type { EntryItem } from "@/mocks/profile"; // 타입을 mocks에서 가져오기
import { CheckCircle } from "lucide-react";
import Image from "next/image";

export function EntryList({ entries }: { entries: EntryItem[] }) {
  if (!entries?.length) {
    return <div className="text-gray-500 text-sm py-10 text-center">거래 내역이 없습니다.</div>;
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold mb-6 text-gray-900">최근 거래 중 성사내역</h3>
      <div className="max-h-96 overflow-y-auto space-y-3 pr-2">
        {entries.map((e) => (
            <div 
              key={e.id} 
              className="
                flex items-center gap-4 p-4 
                bg-white rounded-lg border border-gray-200 
                hover:shadow-sm hover:border-gray-300 
                transition-all duration-200
              "
            >
            {/* NFT 썸네일 */}
            <div className="relative h-16 w-16 rounded-lg overflow-hidden border bg-gray-50 flex-shrink-0">
              <Image
                src={e.imageUrl || "/placeholder.png"}
                alt={e.title}
                fill
                className="object-cover"
              />
            </div>
            
            {/* 거래 정보 */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-medium text-sm truncate">NFT 카드명: {e.title}</h4>
                <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
              </div>
              <p className="text-xs text-gray-500 mb-1">일련번호: {e.serialNumber || e.id}</p>
            </div>
            
            {/* 거래 타입 및 금액 */}
            <div className="text-right flex-shrink-0">
              <div className={`text-sm font-medium ${
                e.type === '구매' ? 'text-blue-600' : 'text-purple-600'
              }`}>
                {e.type} {e.amount || '30,000 소보로'}
              </div>
              <div className="text-xs text-gray-500">{e.date}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}