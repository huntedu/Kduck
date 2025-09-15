import axiosInstance from '@/utils/axiosInstance';
import { StatsOverviewResponse } from './types';

export async function getStatsOverview(): Promise<StatsOverviewResponse> {
  const response = await axiosInstance.get('/api/stats/overview');
  return response.data;
}
