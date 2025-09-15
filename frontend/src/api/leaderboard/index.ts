import axiosInstance from '@/utils/axiosInstance';
import {
  NftMaxRankingResponse,
  UserMaxRankingResponse,
  IdolSumRankingResponse,
  GroupSumRankingResponse,
  UserSumRankingResponse,
} from './types';

export async function getNftMaxRanking(): Promise<NftMaxRankingResponse> {
  const response = await axiosInstance.get('/api/leaderboards/nft/max');
  return response.data;
}

export async function getUserMaxRanking(): Promise<UserMaxRankingResponse> {
  const response = await axiosInstance.get('/api/leaderboards/user/max');
  return response.data;
}

export async function getIdolSumRanking(): Promise<IdolSumRankingResponse> {
  const response = await axiosInstance.get('/api/leaderboards/idol/sum');
  return response.data;
}

export async function getGroupSumRanking(): Promise<GroupSumRankingResponse> {
  const response = await axiosInstance.get('/api/leaderboards/group/sum');
  return response.data;
}

export async function getUserSumRanking(): Promise<UserSumRankingResponse> {
  const response = await axiosInstance.get('/api/leaderboards/users/sum');
  return response.data;
}
