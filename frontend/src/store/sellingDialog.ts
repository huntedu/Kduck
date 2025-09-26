// src/store/sellingDialog.ts
import { create } from 'zustand';

// 추가
// type Preview = { title: string; serial: number; imageUrl: string };

type SellingDialogState = {
  open: boolean;
  nftId?: number;
  openDialog: (params: { nftId: number }) => void;
  closeDialog: () => void;
  // 추가
  // preview?: Preview;
  // price?: number | '';
  // durationDays?: 1 | 7 | 30;
  // confirming?: boolean;
};

export const useSellingDialog = create<SellingDialogState>((set) => ({
  open: false,
  nftId: undefined,
  openDialog: ({ nftId }) => set({ open: true, nftId }),
  closeDialog: () => set({ open: false, nftId: undefined }),
}));

// 추가
// type Actions = {
//   openDialog: (params: { nftId: number; preview: Preview }) => void;
//   closeDialog: () => void;
//   setPrice: (v: number | '') => void;
//   setDuration: (v: 1 | 7 | 30) => void;
//   setConfirming: (v: boolean) => void;
// };


// useSellingDialog 내용을 아래로 변경
// export const useSellDialog = create<SellingDialogState & Actions>((set) => ({
//   open: false,
//   price: '',
//   durationDays: 7,
//   confirming: false,
//   openDialog: ({ nftId, preview }) =>
//     set({ open: true, nftId, preview, price: '', durationDays: 7, confirming: false }),
//   closeDialog: () => set({ open: false }),
//   setPrice: (v) => set({ price: v }),
//   setDuration: (v) => set({ durationDays: v }),
//   setConfirming: (v) => set({ confirming: v }),
// }));

