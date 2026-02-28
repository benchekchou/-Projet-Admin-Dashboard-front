export interface StatsResponse {
  success: boolean;
  data: StatsData;
}

export interface StatsData {
  totalPurchased: number;
  totalRevenueUSD: number;
  totalRevenueETH: number;
  details: PackStats[];
}

export interface PackStats {
  packId: number;
  name: string;
  type: 'bronze' | 'silver' | 'gold' | string; // tu peux étendre si d’autres types
  priceUsd: number;
  totalPurchased: number;
  revenueUSD: number;
  revenueETH: number;
}
export interface StatsOverviewResponse {
  success: boolean;
  data: StatsOverviewData;
}

export interface StatsOverviewData {
  totalUsers: number;
  totalSlots: number;
  totalPacks: number;
  packsAcheter: number;
  slotsAcheter: number;
  nftsMinter: number;
  totalNFTs: number;
  revenue: Revenue;
}

export interface Revenue {
  usd: number;
  eth: number;
}
