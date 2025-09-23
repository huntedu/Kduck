// src/store/sellDialog.ts
import { create } from 'zustand';


type Preview = { title: string; serial: number; imageUrl: string };
type State = {
  open: boolean;
  nftId?: number;
  preview?: Preview;
  price: number | '';
  durationDays: 7 | 14 | 30;
  confirming: boolean;
};
type Actions = {
  openDialog: (p: { nftId: number; preview: Preview }) => void;
  closeDialog: () => void;
  setPrice: (v: number | '') => void;
  setDuration: (v: 7 | 14 | 30) => void;
  setConfirming: (v: boolean) => void;
};

export const useSellDialog = create<State & Actions>((set) => ({
  open: false,
  price: '',
  durationDays: 7,
  confirming: false,
  openDialog: ({ nftId, preview }) =>
    set({ open: true, nftId, preview, price: '', durationDays: 7, confirming: false }),
  closeDialog: () => set({ open: false }),
  setPrice: (v) => set({ price: v }),
  setDuration: (v) => set({ durationDays: v }),
  setConfirming: (v) => set({ confirming: v }),
}));
