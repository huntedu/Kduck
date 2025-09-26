// src/components/organisms/CardListingFilterBar.tsx
"use client";

import React from "react";

interface CardListingFilterBarProps {
  searchTerm: string;
  sortOrder: "asc" | "desc";
  onSearchTermChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSortOrderChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onReset: () => void;
}

export function CardListingFilterBar({
  searchTerm,
  sortOrder,
  onSearchTermChange,
  onSortOrderChange,
  onReset,
}: CardListingFilterBarProps) {
  return (
    <div className="border rounded-lg p-4 mb-2 flex items-center justify-between gap-4 dark:border-black">
      <input
        type="text"
        placeholder="시리얼 넘버, 판매자 검색"
        className="flex-grow px-3 py-3 border rounded dark:border-gray-300"
        value={searchTerm}
        onChange={onSearchTermChange}
      />
      <select
        className="w-48 px-3 py-3 border rounded dark:border-gray-300 dark:text-gray-50"
        value={sortOrder}
        onChange={onSortOrderChange}
      >
        <option value="desc" className="text-gray-500">가격 높은순</option>
        <option value="asc" className="text-gray-500">가격 낮은순</option>
      </select>
      <button
        className="px-4 py-3 rounded-3xl btn btn-holo-fill cursor-pointer bg-gray-200 text-sm"
        onClick={onReset}
        type="button"
      >
        초기화
      </button>
    </div>
  );
}
