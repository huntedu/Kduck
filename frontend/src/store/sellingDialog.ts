// src/store/sellingDialog.ts
import { create } from 'zustand';

type SellingDialogState = {
  open: boolean;
  nftId?: number;
  openDialog: (params: { nftId: number }) => void;
  closeDialog: () => void;
};

export const useSellingDialog = create<SellingDialogState>((set) => ({
  open: false,
  nftId: undefined,
  openDialog: ({ nftId }) => set({ open: true, nftId }),
  closeDialog: () => set({ open: false, nftId: undefined }),
}));
