// src/api/kpi/index.ts
import axiosInstance from '@/utils/axiosInstance';
import { StatsOverviewResponse } from './types';


export async function getStatsOverview(): Promise<StatsOverviewResponse> {
  const res = await axiosInstance.get('/overview/kpi');
  return res.data as StatsOverviewResponse;
}
