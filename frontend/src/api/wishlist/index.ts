// src/api/wishlist/index.ts
import axiosInstance from '@/utils/axiosInstance';
import type { UserWishlistResponse, WishlistCountResponse, WishlistMutateRequest } from './types';

// 카드별 위시리스트 수 조회
export async function getWishlistCountByCard(cardId: number, meUserId?: number): Promise<WishlistCountResponse> {
  const params = meUserId ? { meUserId } : {};
  const { data } = await axiosInstance.get(`/wishlist/cards/${cardId}`, { 
    params,
    withCredentials: true 
  });
  return data;
}

// 위시 등록
export async function addWishlist(req: WishlistMutateRequest): Promise<void> {
  await axiosInstance.post('/wishlist', req, { withCredentials: true });
}

// 위시 삭제
export async function removeWishlist(req: WishlistMutateRequest): Promise<void> {
  // console.log('위시리스트 삭제 API 호출:', req);
  try {
    await axiosInstance.delete('/wishlist', { data: req, withCredentials: true });
    // console.log('위시리스트 삭제 API 성공');
  } catch (error) {
    // console.error('위시리스트 삭제 API 실패:', error);
    throw error;
  }
}

// 유저별 위시리스트 조회
export async function getUserWishlist(UserId: number): Promise<UserWishlistResponse> {
    const { data } = await axiosInstance.get(`/wishlist/profiles/${UserId}`, { withCredentials: true });
    return data;
  }