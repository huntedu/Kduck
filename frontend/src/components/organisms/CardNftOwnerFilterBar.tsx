"use client";

import React from "react";

export function CardNftOwnerFilterBar() {
  return (
    <div className="border rounded-lg p-5 mb-2 bg-gray-50 flex items-center justify-between gap-3">
      <input
        type="text"
        placeholder="시리얼 넘버, 소유자 검색"
        className="flex-grow px-3 py-3 border rounded"
        disabled
      />
      <select className="w-44 px-3 py-3 border rounded" disabled>
        <option>가격 높은순/낮은순</option>
      </select>
      <button className="w-14 px-2 py-3 rounded bg-gray-200 text-sm" disabled>
        초기화
      </button>
    </div>
  );
}
