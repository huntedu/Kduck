"use client";

import React from "react";

export function CardListingFilterBar() {
  return (
    <div className="border rounded-lg p-4 mb-2 bg-gray-50 flex items-center justify-between gap-4">
      <input
        type="text"
        placeholder="일련번호, 판매자 검색"
        className="flex-grow px-3 py-3 border rounded"
        disabled
      />
      <select className="w-48 px-3 py-3 border rounded" disabled>
        <option>가격 높은순/낮은순</option>
      </select>
      <button className="px-4 py-3 rounded bg-gray-200 text-sm" disabled>
        초기화
      </button>
    </div>
  );
}
