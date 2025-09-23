// src/components/molecules/SellingDialog.tsx
'use client';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { useSellingDialog } from '@/store/sellingDialog';
import axiosInstance from '@/utils/axiosInstance';
import { useState } from 'react';

export default function SellingDialog() {
  const { open, nftId, closeDialog } = useSellingDialog();
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('7d'); // 기본값

  const handleConfirm = async () => {
    if (!nftId) return;
    await axiosInstance.post('/auctions', {
      nftId,
      startPrice: Number(price),
      duration,
    });
    closeDialog();
  };

  return (
    <AlertDialog open={open} onOpenChange={closeDialog}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>판매 등록</AlertDialogTitle>
          <AlertDialogDescription>
            가격과 옵션을 입력하여 NFT를 판매 등록합니다.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-3 my-4">
          <Input
            type="number"
            placeholder="가격 입력 (예: 100 USDC)"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
          <select
            className="border rounded px-2 py-1 w-full"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          >
            <option value="1d">1일</option>
            <option value="7d">7일</option>
            <option value="30d">30일</option>
          </select>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel>취소</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm}>등록</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
