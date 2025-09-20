// src/components/organisms/CardDetailInfoCard.tsx
import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { CardDetailInfoCardProps } from "@/types/card";
import { CardDetailInfoHeader, CardDetailInfoBody } from "@/components/molecules";

export function CardDetailInfoCard(props: CardDetailInfoCardProps) {
  return (
    <Card className="p-8 flex flex-col gap-2 border border-gray-400 h-full">
      <CardDetailInfoHeader />
      <CardDetailInfoBody
        title={props.title}          // 내부 컴포넌트엔 title prop 전달
        description={props.description}
        idolName={props.idolName}
        authorName={props.authorName}
        packName={props.packName}
      />
      <div className="mt-6">
        <label className="block text-sm font-semibold mb-2">일련번호 소유자 보기</label>
        <select className="p-2 w-full border rounded shadow-sm focus:outline-none focus:ring focus:ring-indigo-200">
          <option value="">일련번호를 선택하세요</option>
        </select>
      </div>

      <button
        onClick={props.onOffer}
        className="mt-6 w-full py-2 bg-gradient-to-r from-blue-400 to-purple-600 text-white rounded hover:opacity-90 transition"
      >
        오퍼 보내기
      </button>
    </Card>
  );
}