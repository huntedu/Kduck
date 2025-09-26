// src/components/organisms/ProfileEntryList.tsx
"use client";
import type { UserRecentTransactionItem } from "@/api/user/types";
import { CheckCircle } from "lucide-react";
import Image from "next/image";


function roleLabel(role: string) {
  const upper = role?.toUpperCase();
  if (upper === 'BUY' || upper === 'BUYER') return '구매';
  if (upper === 'SELL' || upper === 'SELLER') return '판매';
  return upper || '-';
}

function formatKst(iso: string) {
  try {
    return new Date(iso).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' });
  } catch {
    return iso;
  }
}

function roleColor(role: string) {
  const upper = role?.toUpperCase?.() ?? role;
  if (upper === 'BUY' || upper === 'BUYER') return 'text-blue-600';
  if (upper === 'SELL' || upper === 'SELLER') return 'text-purple-600';
  return 'text-gray-700';
}

export function EntryList({ entries }: { entries: UserRecentTransactionItem[] }) {
  if (!entries?.length) {
    return <div className="text-gray-500 text-sm py-10 text-center">거래 내역이 없습니다.</div>;
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold mb-6 text-gray-900 dark:text-gray-50">최근 거래 중 성사내역</h3>
      <div className="max-h-96 overflow-y-auto space-y-3 pr-2">
        {entries.map((e) => (
            <div 
              key={e.transactionId} 
              className="
                flex items-center gap-4 p-4 
                bg-white dark:bg-gray-800 rounded-lg border card-holo-outline kpi-glow 
                hover:shadow-sm hover:border-gray-300 
                transition-all duration-200
              "
            >
            {/* NFT 썸네일 */}
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border bg-gray-50">
              <Image
                src={e.cardCoverImageUrl || '/images/nft-pack.png'}
                alt={e.cardName}
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>
            
            {/* 거래 정보 */}
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex items-center gap-2">
                <h4 className="truncate text-sm font-medium">
                  {e.cardName}
                </h4>                  
                <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
              </div>
              <p className="text-xs text-gray-500 mb-1">#{e.nftSerialNumber}</p>
            </div>
            
            {/* 거래 타입 및 금액 */}
            <div className="flex-shrink-0 text-right">
              <div className={`text-sm font-medium ${roleColor(e.tradeRole)}`}>
                {roleLabel(e.tradeRole)} · {e.price} 소보로
              </div>
              <div className="text-xs text-gray-500">{formatKst(e.settledAt)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}