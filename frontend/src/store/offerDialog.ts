// src/store/offerDialog.ts
import { create } from 'zustand';
import { useAuthStore } from '@/store/auth';

type Mode = 'card' | 'nft';

interface OpenPayload {
  cardId: number;
  mode?: Mode;
  nftId?: number;
}

interface OfferDialogState {
  isOpen: boolean;
  cardId: number | null;
  mode: Mode;
  nftId: number | null;
  open: (p: OpenPayload) => void;
  close: () => void;
}

export const useOfferDialog = create<OfferDialogState>((set, get) => ({
  isOpen: false,
  cardId: null,
  mode: 'card',
  nftId: null,
  open: ({ cardId, mode = 'card', nftId }) => {
    const user = useAuthStore.getState().user;
    if (!user) {
      alert('로그인 후 이용 가능합니다.');
      return;
    }
    set({ isOpen: true, cardId, mode, nftId: nftId ?? null });
  },
  close: () => set({ isOpen: false, cardId: null, mode: 'card', nftId: null }),
}));
