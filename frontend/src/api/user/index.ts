// src/api/user/index.ts

import axiosInstance from '@/utils/axiosInstance';
import type {
  CreateUserRequest,
  Me,
  ProviderListResponse,
  UpdateUserRequest,
  User,
  UserAfterProfileImage,
  UserListResponse,
  UserRecentTransactionsResponse,
  UserSummary,
  nft,
} from './types';

// 내 유저 정보 조회(로그인 유저)
export async function getMe(): Promise<Me> {
  const { data } = await axiosInstance.get('/auth/me', { withCredentials: true });
  return data;
}

// 유저 전체 조회
export async function getAllUsers(): Promise<UserListResponse> {
  const { data } = await axiosInstance.get('/auth/user', { withCredentials: true });
  return data;
}

// 유저 정보 조회
export async function getUser(userId: number): Promise<User> {
  const { data } = await axiosInstance.get(`/user/${userId}`);
  return data;
}

// 모달용 유저 정보 조회
export async function getUserSummary(userId: number): Promise<UserSummary> {
  const { data } = await axiosInstance.get(`/user/${userId}/summary`);
  return data;
}

// 유저 상세 페이지 최근 거래 조회
export async function getUserRecentTransactions(userId: number): Promise<UserRecentTransactionsResponse> {
  const { data } = await axiosInstance.get(`/user/transaction/${userId}`, { withCredentials: true });
  return data;
}

// 엔터사 정보(제공자) 목록
export async function getUserProviders(): Promise<ProviderListResponse> {
  const { data } = await axiosInstance.get('/user/providers', { withCredentials: true });
  return data;
}

// 프로필 이미지 수정 (PATCH multipart/form-data) 유저 프로필 이미지 수정은 이거 아님
export async function patchUserProfileImage(userId: number, file: File): Promise<UserAfterProfileImage> {
  const fd = new FormData();
  fd.append('file', file);
  const { data } = await axiosInstance.patch(`/user/${userId}/profile-image`, fd, {
    withCredentials: true,
  });
  return data;
}

// 유저 생성
export async function createUser(body: CreateUserRequest): Promise<void> {
  await axiosInstance.post('/user', body, { withCredentials: true });
}

// 유저 삭제
export async function deleteUser(userId: number): Promise<void> {
  await axiosInstance.delete(`/user/${userId}`, { withCredentials: true });
}

// 유저 정보 수정 (UPDATE → PUT/PATCH 명세상 업데이트, multipart)
export async function updateUser(userId: number, req: UpdateUserRequest): Promise<void> {
  const fd = new FormData();
  fd.append('meta', new Blob([JSON.stringify(req.meta)], { type: 'application/json' }));
  if (req.file) fd.append('file', req.file);
  await axiosInstance.patch(`/user/${userId}`, fd, { 
    withCredentials: true,
    headers: { 'Content-Type': undefined as any },
  });
}

export async function getUserNfts(userId: number): Promise<nft[]> {
  const user = await getUser(userId)
  return user?.nfts ?? []
}

// 출석체크
export async function checkin(): Promise<void> {
  const { data } = await axiosInstance.post('/user/checkin', null, {
    withCredentials: true,
    headers: { 'X-Timezone': 'Asia/Seoul' },
  });
  return data;
}