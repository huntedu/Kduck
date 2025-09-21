// src/api/wishlist/index.ts
import axiosInstance from '@/utils/axiosInstance';
import type { UserWishlistResponse, WishlistCountResponse, WishlistMutateRequest } from './types';

// 카드별 위시리스트 수 조회
export async function getWishlistCountByCard(cardId: number): Promise<WishlistCountResponse> {
  const { data } = await axiosInstance.get(`/api/wishlist/cards/${cardId}`, { withCredentials: true });
  return data;
}

// 위시 등록
export async function addWishlist(req: WishlistMutateRequest): Promise<void> {
  await axiosInstance.post('/api/wishlist', req, { withCredentials: true });
}

// 위시 삭제
export async function removeWishlist(req: WishlistMutateRequest): Promise<void> {
  await axiosInstance.delete('/api/wishlist', { data: req, withCredentials: true });
}

// 유저별 위시리스트 조회
export async function getUserWishlist(UserId: number): Promise<UserWishlistResponse> {
    const { data } = await axiosInstance.get(`/api/wishlist/profiles/${UserId}`, { withCredentials: true });
    return data;
  }