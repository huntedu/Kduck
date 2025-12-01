// src/store/cardPurchase.ts
'use client';
import { create } from 'zustand';
import type { Listing, Card } from '@/api/card/types';
import { purchaseListing } from '@/api/listing';
import { getMe } from '@/api/user';

type CardPurchaseStatus = 'idle' | 'confirm' | 'processing' | 'success' | 'error';


interface CardPurchaseState {
  open: boolean;
  listing?: Listing;
  card?: Card;
  status: CardPurchaseStatus;
  errorMessage?: string;
}


interface CardPurchaseActions {
  openWithListing: (listing: Listing, card: Card) => void;
  close: () => void;
  requestConfirm: () => void;
  cancelConfirm: () => void;
  executePurchase: () => Promise<void>;
  resetStatus: () => void;
}


export const useCardPurchase = create<CardPurchaseState & CardPurchaseActions>((set, get) => ({
  open: false,
  listing: undefined,
  card: undefined,
  status: 'idle',
  errorMessage: undefined,
  openWithListing: (listing, card) => {
    set({ open: true, listing, card, status: 'idle', errorMessage: undefined });
  },

  close: () => set({ open: false, listing: undefined, card: undefined, status: 'idle', errorMessage: undefined }),

  requestConfirm: () => {
    set({ status: 'confirm' });
  },

  cancelConfirm: () => set({ status: 'idle' }),

  resetStatus: () => set({ status: 'idle', errorMessage: undefined }),

  executePurchase: async () => {
    const listing = get().listing;
    if (!listing) {
      set({ status: 'error', errorMessage: '구매할 아이템이 없습니다.' });
      return;
    }
    set({ status: 'processing', errorMessage: undefined });
    try {
      const me = await getMe();
      const buyerId = me.userId;
      if (!buyerId) {
        set({ status: 'error', errorMessage: '구매자 정보가 없습니다.' });
        return;
      }
      // console.log('[구매 요청] listingId:', listing.listingId, 'buyerId:', buyerId);
      await purchaseListing(listing.listingId, buyerId);
      set({ status: 'success' });
    } catch (error) {
      set({ status: 'error', errorMessage: (error as Error).message || '구매 실패' });
    }
  },
}));
