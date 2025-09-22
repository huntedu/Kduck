// src/components/organisms/CardNftOwnerFilterBar.tsx
"use client";

import React from "react";

interface CardNftOwnerFilterBarProps {
  searchTerm: string;
  sortOrder: "asc" | "desc";
  onSearchTermChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSortOrderChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onReset: () => void;
}

export function CardNftOwnerFilterBar({
  searchTerm,
  sortOrder,
  onSearchTermChange,
  onSortOrderChange,
  onReset,
}: CardNftOwnerFilterBarProps) {
  return (
    <div className="border rounded-lg p-5 mb-2 bg-gray-50 flex items-center justify-between gap-3 dark:text-black">
      <input
        type="text"
        placeholder="시리얼 넘버, 소유자 검색"
        className="flex-grow px-3 py-3 border rounded dark:border-gray-300"
        value={searchTerm}
        onChange={onSearchTermChange}
      />
      <select
        className="w-44 px-3 py-3 border rounded dark:border-gray-300"
        value={sortOrder}
        onChange={onSortOrderChange}
      >
        <option value="asc">시리얼넘버 오름차순</option>
        <option value="desc">시리얼넘버 내림차순</option>
      </select>
      <button
        className="w-14 px-2 py-3 rounded bg-gray-200 text-sm"
        onClick={onReset}
        type="button"
      >
        초기화
      </button>
    </div>
  );
}
