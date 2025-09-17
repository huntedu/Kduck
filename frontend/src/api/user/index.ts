// src/api/user/index.ts

import axiosInstance from '@/utils/axiosInstance';
import {
  User,
  UserSummary,
  ProviderListResponse,
  UserListResponse,
  CreateUserRequest,
  UpdateUserRequest,
  UpdateProfileImageRequest,
  UpdateProfileImageResponse,
} from './types';

// 유저 전체 조회
export async function getAllUsers(): Promise<UserListResponse> {
  const response = await axiosInstance.get('/user');
  return response.data;
}

// 유저 정보 조회
export async function getUser(userId: number): Promise<User> {
  const response = await axiosInstance.get(`/user/${userId}`);
  return response.data;
}

// 모달용 유저 정보 조회
export async function getUserSummary(userId: number): Promise<UserSummary> {
  const response = await axiosInstance.get(`/user/${userId}/summary`);
  return response.data;
}

// 엔터사 정보 조회
export async function getProviders(): Promise<ProviderListResponse> {
  const response = await axiosInstance.get('/user/provider');
  return response.data;
}

// 내 정보 조회
export async function getMe(): Promise<User> {
  console.log("API 호출 → /auth/me");
  const response = await axiosInstance.get('/auth/me');
  console.log("API 응답", response.status, response.data);
  return response.data;
}

// 유저 생성
export async function createUser(request: CreateUserRequest): Promise<User> {
  const response = await axiosInstance.post('/user', request);
  return response.data;
}

// 유저 삭제
export async function deleteUser(userId: number): Promise<void> {
  await axiosInstance.delete(`/user/${userId}`);
}

// 유저 정보 수정
export async function updateUser(request: UpdateUserRequest): Promise<User> {
  const response = await axiosInstance.put(`/user/${request.userId}`, request);
  return response.data;
}

// 프로필 이미지 수정
export async function updateProfileImage(
  userId: number,
  request: UpdateProfileImageRequest
): Promise<UpdateProfileImageResponse> {
  const formData = new FormData();
  formData.append('file', request.file);
  const response = await axiosInstance.patch(`/user/${userId}/profile-image`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}