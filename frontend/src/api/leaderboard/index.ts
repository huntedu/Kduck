// src/api/leaderboard/index.ts
import axiosInstance from '@/utils/axiosInstance';
import { NftMaxRankingResponse, UserMaxRankingResponse, 
  IdolSumRankingResponse, GroupSumRankingResponse, UserPurchaseMaxRankingResponse,
} from './types';


// NFT별 최고가 랭킹
export async function getNftMaxRanking(): Promise<NftMaxRankingResponse> {
  const { data } = await axiosInstance.get('/leaderboards/nft/max');
  return data;
}

// 개별 NFT 최고가 랭킹
export async function getUserMaxRanking(): Promise<UserMaxRankingResponse> {
  const { data } = await axiosInstance.get('/leaderboards/user/max');
  return data;
}

// 개인 아티스별 NFT 랭킹
export async function getIdolSumRanking(): Promise<IdolSumRankingResponse> {
  const { data } = await axiosInstance.get('/leaderboards/idol/sum');
  return data;
}

// 그룹별 NFT 총합산 랭킹
export async function getGroupSumRanking(): Promise<GroupSumRankingResponse> {
  const { data } = await axiosInstance.get('/leaderboards/group/sum');
  return data;
}

// 개별 NFT 총합산(users/sum)
export async function getUserPurchaseMaxRanking(): Promise<UserPurchaseMaxRankingResponse> {
  const { data } = await axiosInstance.get('/leaderboards/user/purchase/max');
  return data;
}