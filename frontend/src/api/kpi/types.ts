// src/api/kpi/types.ts

export interface StatsOverviewResponse {
  listingsCount: number;        // 진행중 판매 수
  transactionsCount: number;    // 누적 거래 수
  usersCount: number;           // 활성 유저 수
}
