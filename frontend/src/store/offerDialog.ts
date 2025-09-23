// src/store/offerDialog.ts
import { create } from 'zustand';
import { useAuthStore } from '@/store/auth';


type Mode = 'card' | 'nft';

// 다이얼로그 상단에 보여줄 최소 정보
type Preview = {
  title: string;
  serial: number;   // nft.serialNum과 매핑 주의
  imageUrl: string;
};

interface OpenPayload {
  cardId?: number;
  mode?: Mode;
  nftId?: number;
  preview?: Preview;  // 프로필 그리드에서 바로 넘겨줄 미리보기 데이터
}

interface OfferDialogState {
  isOpen: boolean;
  cardId: number | null;
  mode: Mode;
  nftId: number | null;
  preview: Preview | null;  // 프로필 프리뷰
  open: (p: OpenPayload) => void;
  close: () => void;
}

export const useOfferDialog = create<OfferDialogState>((set, get) => ({
  isOpen: false,
  cardId: null,
  mode: 'card',
  nftId: null,
  preview: null,  // 프로필 프리뷰
  open: ({ cardId, mode = 'card', nftId, preview }) => {
    const user = useAuthStore.getState().user;
    if (!user) {
      alert('로그인 후 이용 가능합니다.');
      return;
    }
    set({ 
      isOpen: true, 
      cardId: cardId ?? null, 
      mode, 
      nftId: nftId ?? null,
      preview: preview ?? null, // 프로필 프리뷰
    });
  },
  close: () => set({ 
    isOpen: false, 
    cardId: null, 
    mode: 'card',
    preview: null,  // 프로필 프리뷰 
    nftId: null 
  }),
}));
