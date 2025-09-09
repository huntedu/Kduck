// src/mocks/stats_overview.mock.ts
import type { StatsOverview } from "@/types/stats_overview";

export const statsOverviewMock: StatsOverview = {
  ongoingListingsCount: 42,   // 진행 중 경매
  totalTradedVolume: 1_567, // 총 거래량 (정수)
  HoldingUsersCount: 321,     // 활성 유저
};
