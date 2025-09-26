import React, { useState } from 'react';
import { checkin } from '@/api/user';

export default function CheckinButton() {

  const handleClick = async () => {
    try {
        await checkin();
        alert('오늘의 보상인 10,000 소보로가 충전되었습니다 !');
        window.location.reload();
    } catch (error: any) {
        if (error.response?.status === 401) {
        alert('로그인을 먼저 해주세요 !');
        } else if (error.response?.status === 409) {
        alert('오늘의 보상을 이미 받았습니다. 내일 다시 받을 수 있습니다 !');
        } else {
        alert('알 수 없는 에러가 발생했습니다.');
        }
    }
    };

  return (
    <>
      <button
        className="rounded-full border px-3 py-1.5 text-sm hover:bg-gray-50 dark:border-gray-400 dark:hover:bg-gray-900"
        onClick={handleClick}
      >
        오늘의 보상 받기
      </button>
    </>
  );
}
